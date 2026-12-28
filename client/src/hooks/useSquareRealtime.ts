import { useContext } from "react";

import { SquareRealtimeContext } from "@/contexts/square-realtime-context";

export function useSquareRealtime() {
  return useContext(SquareRealtimeContext);
}
