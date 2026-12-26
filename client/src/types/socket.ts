export type PingResponse = {
  success: boolean;
  message: string;
  serverTime: string;
};

export interface ClientToServerEvents {
  "demo:ping": (callback: (response: PingResponse) => void) => void;
}

export interface ServerToClientEvents {
  "server:ready": (message: string) => void;
}

export type SocketStatus =
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";
