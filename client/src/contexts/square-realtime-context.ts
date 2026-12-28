import { createContext } from "react";

export interface SquareRealtimeContextValue {
  connected: boolean;

  postsRevision: number;

  repliesRevision: number;
}

export const SquareRealtimeContext = createContext<SquareRealtimeContextValue>({
  connected: false,

  postsRevision: 0,

  repliesRevision: 0,
});
