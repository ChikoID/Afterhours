import type { LakeSlot } from "@/types/lantern-lake";

export const LANTERN_LAKE_SLOTS: LakeSlot[] = [
  { x: 25, y: 42 },
  { x: 48, y: 39 },
  { x: 71, y: 44 },
  { x: 25, y: 73 },
  { x: 48, y: 70 },
  { x: 71, y: 75 },
];

export const LANTERNS_PER_PAGE = LANTERN_LAKE_SLOTS.length;
