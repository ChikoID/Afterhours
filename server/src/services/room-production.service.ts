import {
  calculateRoomProduction,
  calculateRoomIdleProduction,
  isRoomActiveDecorationIds,
  type RoomProductionDecoration,
  type RoomProductionPreviewInput,
  type RoomProductionPreviewResult,
} from "@afterhours/matrix";

/**
 * Parses a production simulation request.
 */
export function parseRoomProductionPreview(
  input: unknown,
): RoomProductionPreviewInput | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return null;
  }

  const body = input as Record<string, unknown>;

  if (!isRoomActiveDecorationIds(body.decorationIds)) {
    return null;
  }

  const elapsedMinutes = body.elapsedMinutes;

  if (
    typeof elapsedMinutes !== "number" ||
    !Number.isSafeInteger(elapsedMinutes) ||
    elapsedMinutes < 0
  ) {
    return null;
  }

  return {
    decorationIds: [...body.decorationIds],

    elapsedMinutes,
  };
}

/**
 * Creates a production preview from trusted
 * server-side decoration catalog data.
 */
export function prepareRoomProductionPreview(
  input: RoomProductionPreviewInput,

  decorations: readonly RoomProductionDecoration[],
): RoomProductionPreviewResult | null {
  const catalogIds = new Set(decorations.map((decoration) => decoration.id));

  const hasUnknownDecoration = input.decorationIds.some(
    (id) => !catalogIds.has(id),
  );

  if (hasUnknownDecoration) {
    return null;
  }

  const production = calculateRoomProduction(decorations, input.decorationIds);

  const idle = calculateRoomIdleProduction(
    production.productionPerMinute,
    input.elapsedMinutes,
  );

  return {
    production,
    idle,
  };
}
