import { Server } from "socket.io";
import { env } from "../config/config.js";

function buildRoomId(senderId, receiverId) {
  return [String(senderId), String(receiverId)].sort().join("-");
}

export function createSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: [env.clientUrl, "http://localhost:5173", "http://127.0.0.1:3000"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    socket.on("joinRoom", ({ senderId, receiverId }) => {
      if (!senderId || !receiverId) return;
      socket.join(buildRoomId(senderId, receiverId));
    });
  });

  return io;
}
