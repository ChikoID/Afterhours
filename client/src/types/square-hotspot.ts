import type { IconType } from "react-icons";

export type SquareHotspotId =
  | "discussion"
  | "composer"
  | "perspective"
  | "journal";

export interface SquareHotspotData {
  id: SquareHotspotId;
  title: string;
  description: string;

  x: number;
  y: number;

  icon: IconType;
  accent: string;
}
