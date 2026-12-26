import { useContext } from "react";
import { SocketContext } from "../contexts/socket-context";

export function useSocket() {
  const context = useContext(SocketContext);

  if (!context) {
    throw new Error("useSocket harus digunakan di dalam SocketProvider");
  }

  return context;
}
