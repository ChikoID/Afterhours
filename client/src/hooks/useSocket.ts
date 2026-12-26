import { useEffect, useState } from "react";

import { socket } from "../services/socket";

import type { PingResponse, SocketStatus } from "../types/socket";

export function useSocket() {
  const [status, setStatus] = useState<SocketStatus>(
    socket.connected ? "connected" : "connecting",
  );

  const [serverMessage, setServerMessage] = useState("");

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function handleConnect() {
      setStatus("connected");
      setError(null);
    }

    function handleDisconnect() {
      setStatus("disconnected");
      setServerMessage("");
    }

    function handleConnectError(err: Error) {
      setStatus("error");
      setError(err.message);
    }

    function handleReady(message: string) {
      setServerMessage(message);
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("server:ready", handleReady);

    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("server:ready", handleReady);

      socket.disconnect();
    };
  }, []);

  async function pingServer(): Promise<PingResponse> {
    if (!socket.connected) {
      throw new Error("Socket belum terhubung.");
    }

    return socket.timeout(5000).emitWithAck("demo:ping");
  }

  return {
    status,
    isConnected: status === "connected",
    serverMessage,
    error,
    pingServer,
  };
}
