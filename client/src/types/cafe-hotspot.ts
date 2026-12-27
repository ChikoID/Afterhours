import type { IconType } from "react-icons";

export type CafeHotspotId = "catalog" | "opening" | "state-lab" | "session";

export interface CafeHotspotData {
  id: CafeHotspotId;
  title: string;
  description: string;
  x: number;
  y: number;
  icon: IconType;
  accent: string;
}

export interface CafeFocusRequest {
  id: number;
  slug: string;
  target: Exclude<CafeHotspotId, "catalog">;
}
