import type { Server } from "socket.io";

import { env } from "../config/env.js";

import { SESSION_COOKIE_NAME, hashSessionToken } from "../utils/session.js";

import { findSessionUser } from "../repositories/session.repository.js";

const NAMESPACE = "/personal-room";

function getUserRoom(userId: number) {
  return `personal-room:user:${userId}`;
}

export function setupPersonalRoomSocket(io: Server) {
  const namespace = io.of(NAMESPACE);

  namespace.use(async (socket, next) => {
    try {
      if (socket.handshake.headers.origin !== env.CLIENT_ORIGIN) {
        return next(new Error("Origin not allowed"));
      }

      const cookies = socket.handshake.headers.cookie ?? "";

      const sessionCookie = cookies
        .split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) =>
          cookie.startsWith(`${SESSION_COOKIE_NAME}=`)
        );

      const token = sessionCookie?.slice(
        SESSION_COOKIE_NAME.length + 1
      );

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
    void Promise.resolve(
      socket.join(getUserRoom(socket.data.userId))
    )
      .then(() => socket.emit("room:ready"))
      .catch(() => socket.disconnect());
  });
}

export async function notifyRoomOwner(
  io: Server,
  userId: number,
  revision: number
) {
  const sockets = await io
    .of(NAMESPACE)
    .in(getUserRoom(userId))
    .fetchSockets();

  await Promise.all(
    sockets.map(async (socket) => {
      const user = await findSessionUser(
        socket.data.sessionHash
      );

      if (!user || user.id !== userId) {
        socket.disconnect();
        return;
      }

      socket.emit("room:changed", { revision });
    })
  );
}
