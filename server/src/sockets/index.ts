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
      allowRequest: (req, callback) => {
        const origin = req.headers.origin;

        const allowed =
          origin === undefined ||
          origin === env.CLIENT_ORIGIN ||
          (env.NODE_ENV !== "production" &&
            origin === "http://localhost:5173");

        callback(null, allowed);
      },
    },
  );

  io.on("connection", (socket) => {
    console.log("[Socket.IO] Client connected.");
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

    socket.on("disconnect", () => {
      console.log("[Socket.IO] Client disconnected.");
    });
  });

  console.log("Socket.IO berhasil diinisialisasi.");

  return io;
}
