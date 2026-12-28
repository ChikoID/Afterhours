import { ROOM_GRID_HEIGHT, ROOM_GRID_WIDTH } from "@afterhours/matrix";

import type { RoomPlacement } from "@/types/personal-room";

export const ROOM_CELLS = Array.from(
  { length: ROOM_GRID_WIDTH * ROOM_GRID_HEIGHT },
  (_, index) => ({
    gridX: index % ROOM_GRID_WIDTH,
    gridY: Math.floor(index / ROOM_GRID_WIDTH),
  }),
);

export function findOccupant(
  placements: RoomPlacement[], gridX: number, gridY: number,
): RoomPlacement | undefined {
  return placements.find((item) => item.gridX === gridX && item.gridY === gridY);
}

export function createPlacementDraft(
  decorationId: number,
  placements: RoomPlacement[],
): RoomPlacement | null {
  const current = placements.find((item) => item.decorationId === decorationId);
  if (current) return { ...current };
  // Prefer the front of the room, with more visible floor space.
  const cell = [...ROOM_CELLS].reverse().find(
    ({ gridX, gridY }) => !findOccupant(placements, gridX, gridY),
  );
  return cell ? { decorationId, ...cell, rotationDegrees: 0, scalePercent: 100 } : null;
}

export function isSamePlacement(a: RoomPlacement | null, b?: RoomPlacement) {
  return !!a && !!b && a.decorationId === b.decorationId
    && a.gridX === b.gridX && a.gridY === b.gridY
    && a.rotationDegrees === b.rotationDegrees && a.scalePercent === b.scalePercent;
}
