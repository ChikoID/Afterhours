import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";

import { env } from "../config/env";

import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../types/socket";

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
  env.API_URL,
  {
    autoConnect: false,
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  },
);
