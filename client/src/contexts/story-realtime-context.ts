import { createContext, useContext } from "react";

export interface StoryRealtimeContextValue {
  connected: boolean;

  subscribe: (listener: () => void) => () => void;
}

export const StoryRealtimeContext = createContext<StoryRealtimeContextValue>({
  connected: false,

  subscribe: () => () => undefined,
});

export function useStoryRealtime() {
  return useContext(StoryRealtimeContext);
}
