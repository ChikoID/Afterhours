import { io } from "socket.io-client";
import { env } from "@/config/env";

export function createLanternSocket() {
  const socketUrl = (import.meta.env.VITE_SOCKET_URL || env.API_URL).replace(
    /\/+$/,
    "",
  );

  return io(`${socketUrl}/lanterns`, {
    autoConnect: false,
    withCredentials: true,
  });
}
