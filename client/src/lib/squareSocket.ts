import { io } from "socket.io-client";

import type { Socket } from "socket.io-client";

import { env } from "@/config/env";

import type { SquareChangeScope } from "@/types/square";

interface SquareServerEvents {
  "square:ready": () => void;

  "square:changed": (scope: SquareChangeScope) => void;
}

export function createSquareSocket(): Socket<SquareServerEvents> {
  const socketUrl = (import.meta.env.VITE_SOCKET_URL || env.API_URL).replace(
    /\/+$/,
    "",
  );

  return io(`${socketUrl}/midnight-square`, {
    autoConnect: false,

    withCredentials: true,

    reconnection: true,

    reconnectionDelay: 1000,

    reconnectionDelayMax: 5000,
  });
}
