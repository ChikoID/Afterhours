import { useEffect, useMemo, useState } from "react";

import type { ReactNode } from "react";

import { SquareRealtimeContext } from "@/contexts/square-realtime-context";

import { createSquareSocket } from "@/lib/squareSocket";

import type { SquareChangeScope } from "@/types/square";

interface SquareRealtimeProviderProps {
  children: ReactNode;

  userId?: number;
}

export function SquareRealtimeProvider({
  children,
  userId,
}: SquareRealtimeProviderProps) {
  const [connected, setConnected] = useState(false);

  const [postsRevision, setPostsRevision] = useState(0);

  const [repliesRevision, setRepliesRevision] = useState(0);

  useEffect(() => {
    if (userId === undefined) {
      return;
    }

    const socket = createSquareSocket();

    function synchronizeAll() {
      setPostsRevision((previous) => previous + 1);

      setRepliesRevision((previous) => previous + 1);
    }

    function handleReady() {
      setConnected(true);

      synchronizeAll();
    }

    function handleDisconnect() {
      setConnected(false);
    }

    function handleChange(scope: SquareChangeScope) {
      if (scope === "posts") {
        // Post removal also affects its replies.
        synchronizeAll();
      } else if (scope === "replies") {
        setRepliesRevision((previous) => previous + 1);
      }
    }

    function handleFocus() {
      synchronizeAll();

      if (!socket.connected && !socket.active) {
        socket.connect();
      }
    }

    socket.on("square:ready", handleReady);

    socket.on("square:changed", handleChange);

    socket.on("disconnect", handleDisconnect);

    socket.on("connect_error", handleDisconnect);

    socket.connect();

    // Fallback when a notification is missed
    // or moderation is performed outside the API.
    const interval = window.setInterval(synchronizeAll, 20_000);

    window.addEventListener("focus", handleFocus);

    return () => {
      window.clearInterval(interval);

      window.removeEventListener("focus", handleFocus);

      socket.off("square:ready", handleReady);

      socket.off("square:changed", handleChange);

      socket.off("disconnect", handleDisconnect);

      socket.off("connect_error", handleDisconnect);

      socket.disconnect();
    };
  }, [userId]);

  const value = useMemo(
    () => ({
      connected,

      postsRevision,

      repliesRevision,
    }),
    [connected, postsRevision, repliesRevision],
  );

  return (
    <SquareRealtimeContext.Provider value={value}>
      {children}
    </SquareRealtimeContext.Provider>
  );
}
