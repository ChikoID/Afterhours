import { io, type Socket } from "socket.io-client";

import { env } from "@/config/env";

interface RoomServerEvents {
  "room:ready": () => void;

  "room:changed": (payload: {
    revision: number;
  }) => void;
}

export function createPersonalRoomSocket(): Socket<RoomServerEvents> {
  const socketUrl = (
    import.meta.env.VITE_SOCKET_URL || env.API_URL
  ).replace(/\/+$/, "");

  return io(
    `${socketUrl}/personal-room`,
    {
      autoConnect: false,
      withCredentials: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    }
  ) as Socket<RoomServerEvents>;
}
