import { feedbackKey } from "@/i18n/errors";
import {
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import { SocketContext } from "./socket-context";
import { socket } from "@/services/socket";
import type { SocketStatus, PingResponse } from "@/types/socket";

type SocketProviderProps = {
  children: ReactNode;
};

export default function SocketProvider({ children }: SocketProviderProps) {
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
      setError(feedbackKey(err));
    }

    function handleReconnectAttempt() {
      setStatus("connecting");
      setError(null);
    }

    function handleReconnectFailed() {
      setStatus("error");
      setServerMessage("");
      setError("Unable to reconnect to the realtime server.");
    }

    function handleReady(message: string) {
      setServerMessage(message);
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("server:ready", handleReady);

    socket.io.on("reconnect_attempt", handleReconnectAttempt);
    socket.io.on("reconnect_failed", handleReconnectFailed);

    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("server:ready", handleReady);
      socket.io.off("reconnect_attempt", handleReconnectAttempt);
      socket.io.off("reconnect_failed", handleReconnectFailed);

      socket.disconnect();
    };
  }, []);

  const pingServer = useCallback(async (): Promise<PingResponse> => {
    if (!socket.connected) {
      throw new Error("Socket belum terhubung.");
    }

    return socket.timeout(5000).emitWithAck("demo:ping");
  }, []);
  const value = useMemo(
    () => ({
      status,
      isConnected: status === "connected",
      serverMessage,
      error,
      pingServer,
    }),
    [status, serverMessage, error, pingServer],
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}
