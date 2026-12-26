import { Server } from "socket.io";
import type { Server as HTTPServer } from "node:http";

import { env } from "../config/env.js";

import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../types/socket.js";

export function initializeSocket(httpServer: HTTPServer) {
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(
    httpServer,
    {
      cors: {
        origin: env.CLIENT_ORIGIN,
        methods: ["GET", "POST"],
        credentials: true,
      },
    },
  );

  io.on("connection", (socket) => {
    console.log(`[Socket.IO] Connected: ${socket.id}`);
    socket.emit("server:ready", "AFTERHOURS realtime server connected.");

    if (env.NODE_ENV === "development") {
      socket.on("demo:ping", (callback) => {
        if (typeof callback !== "function") {
          return;
        }

        callback({
          success: true,
          message: "Pong from AFTERHOURS server!",
          serverTime: new Date().toISOString(),
        });
      });
    }

    socket.on("disconnect", (reason) => {
      console.log(`[Socket.IO] Disconnected: ${socket.id}`);

      console.log(`[Socket.IO] Reason: ${reason}`);
    });
  });

  console.log("Socket.IO berhasil diinisialisasi.");

  return io;
}
