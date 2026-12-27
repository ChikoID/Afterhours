import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ReactNode } from "react";

import { StoryRealtimeContext } from "@/contexts/story-realtime-context";

import { useAuth } from "@/hooks/useAuth";

import { createStorySocket } from "@/lib/storySocket";

interface StoryRealtimeProviderProps {
  children: ReactNode;
}

export function StoryRealtimeProvider({
  children,
}: StoryRealtimeProviderProps) {
  const { user } = useAuth();

  const userId = user?.id;

  const [connected, setConnected] = useState(false);

  const listeners = useRef(new Set<() => void>());

  const subscribe = useCallback((listener: () => void) => {
    const subscriptions = listeners.current;

    subscriptions.add(listener);

    return () => {
      subscriptions.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (userId === undefined) {
      return;
    }

    const socket = createStorySocket();

    function notify() {
      for (const listener of listeners.current) {
        listener();
      }
    }

    function handleReady() {
      setConnected(true);

      // Fetch latest data after joining
      // the authenticated room.
      notify();
    }

    function handleDisconnect() {
      setConnected(false);
    }

    socket.on("story:ready", handleReady);
    socket.on("story:changed", notify);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleDisconnect);

    socket.connect();

    // Fallback synchronization in case
    // a realtime notification is missed.
    const interval = window.setInterval(notify, 20_000);

    window.addEventListener("focus", notify);

    return () => {
      window.clearInterval(interval);

      window.removeEventListener("focus", notify);

      socket.off("story:ready", handleReady);
      socket.off("story:changed", notify);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleDisconnect);

      socket.disconnect();
    };
  }, [userId]);

  const value = useMemo(
    () => ({
      connected,
      subscribe,
    }),
    [connected, subscribe],
  );

  return (
    <StoryRealtimeContext.Provider value={value}>
      {children}
    </StoryRealtimeContext.Provider>
  );
}
