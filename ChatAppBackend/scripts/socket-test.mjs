import { io } from "socket.io-client";

const SERVER_URL = process.env.SOCKET_URL || "http://localhost:8000";
const timeoutMs = Number(process.env.SOCKET_TIMEOUT_MS || 8000);

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)
    ),
  ]);
}

async function main() {
  const senderId = process.env.SENDER_ID || "u1";
  const receiverId = process.env.RECEIVER_ID || "u2";
  const room = [senderId, receiverId].sort().join("-");

  const socket = io(SERVER_URL, {
    transports: ["websocket", "polling"],
    withCredentials: true,
    timeout: timeoutMs,
  });

  socket.on("connect_error", (err) => {
    // eslint-disable-next-line no-console
    console.error("connect_error:", err?.message || err);
  });

  await withTimeout(
    new Promise((resolve) => socket.once("connect", resolve)),
    timeoutMs,
    "Socket connect"
  );

  // eslint-disable-next-line no-console
  console.log("connected", { id: socket.id, SERVER_URL });

  socket.emit("joinRoom", room);
  // eslint-disable-next-line no-console
  console.log("joinRoom sent", { room });

  const msg = {
    senderId,
    receiverId,
    text: `test-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  const got = withTimeout(
    new Promise((resolve) => socket.once("newMessage", resolve)),
    timeoutMs,
    "newMessage receive"
  );

  socket.emit("sendMessage", msg);
  // eslint-disable-next-line no-console
  console.log("sendMessage sent", msg);

  const received = await got;
  // eslint-disable-next-line no-console
  console.log("newMessage received", received);

  socket.disconnect();
  // eslint-disable-next-line no-console
  console.log("disconnected");
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exitCode = 1;
});

