import { createContext } from "react";
import type { PingResponse, SocketStatus } from "../types/socket";

export type SocketContextValue = {
  status: SocketStatus;
  isConnected: boolean;
  serverMessage: string;
  error: string | null;

  pingServer: () => Promise<PingResponse>;
};

export const SocketContext = createContext<SocketContextValue | null>(null);
