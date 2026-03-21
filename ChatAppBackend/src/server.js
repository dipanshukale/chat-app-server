import http from "http";

import { loadEnv } from "./config/env.js";
import { assertRequiredEnv, env, loadConfig } from "./config/config.js";
import { connectDb } from "./config/db.js";
import { configureCloudinary } from "./config/cloudinary.config.js";
import { createApp } from "./app.js";
import { createMessageRoutes } from "./routes/message.routes.js";
import { createSocketServer } from "./socket/socket.js";

loadEnv();
loadConfig();
assertRequiredEnv();
configureCloudinary();

await connectDb();

const server = http.createServer();
const io = createSocketServer(server);
const app = createApp({ messageRoutes: createMessageRoutes({ io }) });
server.on("request", app);

server.listen(env.port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on port ${env.port}`);
});

