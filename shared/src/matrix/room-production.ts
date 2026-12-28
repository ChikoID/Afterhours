import { multiplyMatrices, transposeMatrix } from "./operations.js";

import type {
  RoomActiveValue,
  RoomResourceVector,
  RoomProductionDecoration,
  RoomProductionResult,
  RoomIdleProductionResult,
  RoomSettlementInput,
  RoomSettlementResult,
} from "../types/room-production.js";

export const ROOM_RESOURCE_DIMENSIONS = [
  "Stardust",
  "Moonlight",
  "Warmth",
] as const;

export const ROOM_GRID_WIDTH = 8;

export const ROOM_GRID_HEIGHT = 6;

export const ROOM_MAX_PLACEMENTS = ROOM_GRID_WIDTH * ROOM_GRID_HEIGHT;

export const ROOM_MAX_IDLE_MINUTES = 480;

export const ROOM_MAX_RESOURCE_BALANCE = 1_000_000;

export const ROOM_MAX_DECORATION_PRODUCTION = 100;

export const ROOM_MAX_PRODUCTION_PER_MINUTE =
  ROOM_MAX_PLACEMENTS * ROOM_MAX_DECORATION_PRODUCTION;

const MAX_UNSIGNED_INT = 4_294_967_295;

const MINUTE_MS = 60_000;

/**
 * Validates a single non-negative integer.
 */
function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

/**
 * Validates a MySQL unsigned integer identifier.
 */
export function isRoomDecorationId(value: unknown): value is number {
  return isNonNegativeInteger(value) && value > 0 && value <= MAX_UNSIGNED_INT;
}

/**
 * Validates a resource vector with three integer components.
 */
export function isRoomResourceVector(
  value: unknown,
  maximum = ROOM_MAX_RESOURCE_BALANCE,
): value is RoomResourceVector {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    [0, 1, 2].every((index) => {
      const component = value[index];

      return isNonNegativeInteger(component) && component <= maximum;
    })
  );
}

/**
 * Validates a list of active decoration IDs.
 *
 * Every decoration can be placed at most once.
 */
export function isRoomActiveDecorationIds(value: unknown): value is number[] {
  if (!Array.isArray(value) || value.length > ROOM_MAX_PLACEMENTS) {
    return false;
  }

  const ids = new Set<number>();

  for (const id of value) {
    if (!isRoomDecorationId(id) || ids.has(id)) {
      return false;
    }

    ids.add(id);
  }

  return true;
}

/**
 * Validates the catalog before constructing its matrix.
 */
function validateProductionDecorations(
  decorations: readonly RoomProductionDecoration[],
): void {
  if (!Array.isArray(decorations)) {
    throw new Error("Katalog dekorasi tidak valid");
  }

  const ids = new Set<number>();

  for (const decoration of decorations) {
    if (
      !decoration ||
      !isRoomDecorationId(decoration.id) ||
      !isRoomResourceVector(
        decoration.production,
        ROOM_MAX_DECORATION_PRODUCTION,
      )
    ) {
      throw new Error("Data produksi dekorasi tidak valid");
    }

    if (ids.has(decoration.id)) {
      throw new Error("ID dekorasi tidak boleh duplikat");
    }

    ids.add(decoration.id);
  }
}

/**
 * Constructs a 3 × n production matrix.
 *
 * Each decoration forms one matrix column.
 */
export function createRoomProductionMatrix(
  decorations: readonly RoomProductionDecoration[],
): number[][] {
  validateProductionDecorations(decorations);

  if (decorations.length === 0) {
    return [[], [], []];
  }

  return transposeMatrix(
    decorations.map((decoration) => decoration.production),
  );
}

/**
 * Constructs a binary activation vector.
 *
 * 1 = installed
 * 0 = not installed
 */
export function createRoomActiveVector(
  decorations: readonly RoomProductionDecoration[],
  activeDecorationIds: readonly number[],
): RoomActiveValue[] {
  validateProductionDecorations(decorations);

  if (!isRoomActiveDecorationIds(activeDecorationIds)) {
    throw new Error("Vektor dekorasi aktif tidak valid");
  }

  const catalogIds = new Set(decorations.map((decoration) => decoration.id));

  const activeIds = new Set(activeDecorationIds);

  for (const id of activeIds) {
    if (!catalogIds.has(id)) {
      throw new Error("Dekorasi aktif tidak tersedia dalam katalog");
    }
  }

  return decorations.map((decoration): RoomActiveValue => {
    return activeIds.has(decoration.id) ? 1 : 0;
  });
}

/**
 * Calculates resource production:
 *
 * A = production matrix (3 × n)
 * x = active decoration vector (n × 1)
 * r = A × x                 (3 × 1)
 */
export function calculateRoomProduction(
  decorations: readonly RoomProductionDecoration[],
  activeDecorationIds: readonly number[],
): RoomProductionResult {
  const productionMatrix = createRoomProductionMatrix(decorations);

  const activeVector = createRoomActiveVector(decorations, activeDecorationIds);

  const activeMatrix = activeVector.map((value) => [value]);

  let productionPerMinute: RoomResourceVector = [0, 0, 0];

  // Existing matrix helpers require non-empty matrices.
  // An empty catalog therefore uses the zero result.
  if (decorations.length > 0) {
    const result = multiplyMatrices(productionMatrix, activeMatrix);

    productionPerMinute = [result[0][0], result[1][0], result[2][0]];
  }

  return {
    decorationIds: decorations.map((decoration) => decoration.id),

    productionMatrix,

    activeVector,

    activeMatrix,

    productionPerMinute,
  };
}

/**
 * Calculates production accumulated over whole minutes.
 *
 * R = t × r
 */
export function calculateRoomIdleProduction(
  productionPerMinute: RoomResourceVector,
  elapsedMinutes: number,
): RoomIdleProductionResult {
  if (
    !isRoomResourceVector(productionPerMinute, ROOM_MAX_PRODUCTION_PER_MINUTE)
  ) {
    throw new Error("Produksi resource tidak valid");
  }

  if (!isNonNegativeInteger(elapsedMinutes)) {
    throw new Error("Durasi idle tidak valid");
  }

  const effectiveMinutes = Math.min(elapsedMinutes, ROOM_MAX_IDLE_MINUTES);

  const result = multiplyMatrices([[effectiveMinutes]], [productionPerMinute]);

  const produced: RoomResourceVector = [
    result[0][0],
    result[0][1],
    result[0][2],
  ];

  return {
    elapsedMinutes,

    effectiveMinutes,

    limitedByIdleCap: elapsedMinutes > ROOM_MAX_IDLE_MINUTES,

    produced,
  };
}

/**
 * Calculates the next balance without modifying the input.
 *
 * This is a pure mathematical function.
 * Persistence and transactions are handled by the server.
 */
export function settleRoomProduction(
  input: RoomSettlementInput,
): RoomSettlementResult {
  const { balance, productionPerMinute, lastSettledAtMs, nowMs } = input;

  if (!isRoomResourceVector(balance)) {
    throw new Error("Saldo resource tidak valid");
  }

  if (
    !isNonNegativeInteger(lastSettledAtMs) ||
    !isNonNegativeInteger(nowMs) ||
    nowMs < lastSettledAtMs
  ) {
    throw new Error("Waktu settlement tidak valid");
  }

  const elapsedMs = nowMs - lastSettledAtMs;

  const elapsedMinutes = Math.floor(elapsedMs / MINUTE_MS);

  const idle = calculateRoomIdleProduction(productionPerMinute, elapsedMinutes);

  const credited: RoomResourceVector = [0, 0, 0];

  const overflow: RoomResourceVector = [0, 0, 0];

  const nextBalance: RoomResourceVector = [0, 0, 0];

  const indices = [0, 1, 2] as const;

  for (const index of indices) {
    const availableCapacity = ROOM_MAX_RESOURCE_BALANCE - balance[index];

    credited[index] = Math.min(idle.produced[index], availableCapacity);

    overflow[index] = idle.produced[index] - credited[index];

    nextBalance[index] = balance[index] + credited[index];
  }

  // Preserve unfinished minutes unless the idle cap is reached.
  const nextSettledAtMs =
    elapsedMs >= ROOM_MAX_IDLE_MINUTES * MINUTE_MS
      ? nowMs
      : lastSettledAtMs + elapsedMinutes * MINUTE_MS;

  return {
    ...idle,

    previousBalance: [balance[0], balance[1], balance[2]],

    credited,

    overflow,

    nextBalance,

    nextSettledAtMs,
  };
}
