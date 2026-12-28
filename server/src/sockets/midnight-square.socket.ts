import type { Server } from "socket.io";

import { env } from "../config/env.js";

import { SESSION_COOKIE_NAME, hashSessionToken } from "../utils/session.js";

import { findSessionUser } from "../repositories/session.repository.js";

const NAMESPACE = "/midnight-square";

export type SquareChangeScope = "posts" | "replies";

export function setupMidnightSquareSocket(io: Server) {
  const namespace = io.of(NAMESPACE);

  namespace.use(async (socket, next) => {
    try {
      const origin = socket.handshake.headers.origin;

      if (origin !== env.CLIENT_ORIGIN) {
        return next(new Error("Origin not allowed"));
      }

      const cookies = socket.handshake.headers.cookie ?? "";

      const sessionCookie = cookies
        .split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith(`${SESSION_COOKIE_NAME}=`));

      const token = sessionCookie?.slice(SESSION_COOKIE_NAME.length + 1);

      if (!token || !/^[a-f0-9]{64}$/.test(token)) {
        return next(new Error("Authentication required"));
      }

      const sessionHash = hashSessionToken(token);

      const user = await findSessionUser(sessionHash);

      if (!user) {
        return next(new Error("Session expired"));
      }

      socket.data.userId = user.id;

      socket.data.sessionHash = sessionHash;

      next();
    } catch {
      next(new Error("Connection rejected"));
    }
  });

  namespace.on("connection", (socket) => {
    socket.emit("square:ready");
  });
}

/**
 * Mengirim invalidation event kepada client
 * dengan session yang masih valid.
 *
 * Tidak mengirim user ID, posting, reply,
 * maupun data journal.
 */
export async function notifySquareChange(io: Server, scope: SquareChangeScope) {
  const namespace = io.of(NAMESPACE);

  const sockets = await namespace.fetchSockets();

  await Promise.allSettled(
    sockets.map(async (socket) => {
      const hash = socket.data.sessionHash;

      const userId = socket.data.userId;

      if (typeof hash !== "string" || typeof userId !== "number") {
        socket.disconnect();
        return;
      }

      const user = await findSessionUser(hash);

      if (!user || user.id !== userId) {
        socket.disconnect();
        return;
      }

      socket.emit("square:changed", scope);
    }),
  );
}
