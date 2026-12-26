import { io } from "socket.io-client";

export function createLanternSocket() {
  const socketUrl = (import.meta.env.VITE_SOCKET_URL as string).replace(
    /\/+$/,
    "",
  );

  return io(`${socketUrl}/lanterns`, {
    autoConnect: false,
    withCredentials: true,
  });
}
