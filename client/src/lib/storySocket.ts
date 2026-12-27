import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";

import { env } from "@/config/env";

interface StoryServerEvents {
  "story:ready": () => void;
  "story:changed": () => void;
}

export function createStorySocket(): Socket<StoryServerEvents> {
  const socketUrl = (import.meta.env.VITE_SOCKET_URL || env.API_URL).replace(
    /\/+$/,
    "",
  );

  return io(`${socketUrl}/story-sessions`, {
    autoConnect: false,
    withCredentials: true,
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });
}
