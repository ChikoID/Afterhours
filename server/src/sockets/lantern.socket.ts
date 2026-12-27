import type { Server } from "socket.io";

import { env } from "../config/env.js";
import { SESSION_COOKIE_NAME, hashSessionToken } from "../utils/session.js";

import { findSessionUser } from "../repositories/session.repository.js";

export function setupLanternSocket(io: Server) {
  const namespace = io.of("/lanterns");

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
      if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
        return next(new Error("Authentication required"));
      }

      const user = await findSessionUser(hashSessionToken(token));
      if (!user) {
        return next(new Error("Session expired"));
      }

      next();
      socket.data.userId = user.id;
      socket.data.sessionHash = hashSessionToken(token);
    } catch {
      next(new Error("Connection rejected"));
    }
  });

  namespace.on("connection", (socket) => {
    void socket.join(`support:user:${socket.data.userId}`);
  });
}

export async function notifySupportOwner(io: Server, ownerId: number) {
  const namespace = io.of("/lanterns");

  const sockets = await namespace.in(`support:user:${ownerId}`).fetchSockets();

  for (const socket of sockets) {
    const hash = socket.data.sessionHash;

    if (typeof hash !== "string") {
      socket.disconnect(true);
      continue;
    }

    const user = await findSessionUser(hash);

    if (!user || user.id !== ownerId) {
      socket.disconnect(true);
      continue;
    }

    socket.emit("support:received");
  }
}
