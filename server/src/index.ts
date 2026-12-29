import { setupCommons } from "./sockets/commons.socket.js";
import { createServer } from "node:http";
import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase, pool } from "./config/database.js";
import { initializeSocket } from "./sockets/index.js";
import { setupLanternSocket } from "./sockets/lantern.socket.js";
import { setupStorySessionSocket } from "./sockets/story-session.socket.js";
import { setupMidnightSquareSocket } from "./sockets/midnight-square.socket.js";
import { setupPersonalRoomSocket } from "./sockets/personal-room.socket.js";

const server = createServer(app);

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    const io = initializeSocket(server);
    app.set("io", io);
    setupLanternSocket(io);
    setupStorySessionSocket(io);
    setupMidnightSquareSocket(io);
    setupPersonalRoomSocket(io);
    setupCommons(io);

    server.listen(env.PORT, env.HOST, () => {
      console.log("----------------------------------------");
      console.log("  AFTERHOURS - Backend Server");
      console.log("----------------------------------------");
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(
        `Frontend: ${
          env.SERVE_CLIENT ? "Integrated" : "Separate"
        }`,
      );
      console.log(`Server: ${env.CLIENT_ORIGIN}`);
      console.log(`  Database    : ${env.DB_NAME}`);
      console.log("----------------------------------------");
    });
  } catch (error) {
    console.error("Gagal menjalankan server:", error);

    await pool.end();
    process.exitCode = 1;
  }
}

void startServer();
