import {
  isRoomDecorationId,
  ROOM_GRID_WIDTH,
  ROOM_GRID_HEIGHT,
  type RoomResourceVector,
} from "@afterhours/matrix";

import type {
  RoomRevisionInput,
  UnlockRoomDecorationInput,
  UpsertRoomPlacementInput,
} from "../types/personal-room.js";

const MAX_UNSIGNED_INT = 4_294_967_295;

export class PersonalRoomError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);

    this.name = "PersonalRoomError";
  }
}

function asRecord(input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return null;
  }

  return input as Record<string, unknown>;
}

function isIntegerBetween(
  value: unknown,
  min: number,
  max: number,
): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  );
}

export function isRoomRevision(value: unknown): value is number {
  return isIntegerBetween(value, 0, MAX_UNSIGNED_INT);
}

export function parseRoomDecorationId(value: unknown): number | null {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const id = Number(value);

  return isRoomDecorationId(id) ? id : null;
}

export function parseRoomRevisionQuery(value: unknown): number | null {
  if (typeof value !== "string" || !/^(0|[1-9]\d*)$/.test(value)) {
    return null;
  }

  const revision = Number(value);

  return isRoomRevision(revision) ? revision : null;
}

export function parseRoomCollectionInput(
  input: unknown,
): RoomRevisionInput | null {
  const body = asRecord(input);

  if (!body || !isRoomRevision(body.expectedRevision)) {
    return null;
  }

  return {
    expectedRevision: body.expectedRevision,
  };
}

export function parseUnlockRoomDecorationInput(
  input: unknown,
): UnlockRoomDecorationInput | null {
  const body = asRecord(input);

  if (
    !body ||
    !isRoomDecorationId(body.decorationId) ||
    !isRoomRevision(body.expectedRevision)
  ) {
    return null;
  }

  return {
    decorationId: body.decorationId,
    expectedRevision: body.expectedRevision,
  };
}

export function parseUpsertRoomPlacementInput(
  input: unknown,
): UpsertRoomPlacementInput | null {
  const body = asRecord(input);

  if (!body) {
    return null;
  }

  const { gridX, gridY, rotationDegrees, scalePercent, expectedRevision } =
    body;

  if (
    !isIntegerBetween(gridX, 0, ROOM_GRID_WIDTH - 1) ||
    !isIntegerBetween(gridY, 0, ROOM_GRID_HEIGHT - 1) ||
    !isIntegerBetween(rotationDegrees, -180, 180) ||
    !isIntegerBetween(scalePercent, 50, 150) ||
    !isRoomRevision(expectedRevision)
  ) {
    return null;
  }

  return {
    gridX,
    gridY,
    rotationDegrees,
    scalePercent,
    expectedRevision,
  };
}

export function canAffordRoomDecoration(
  balance: RoomResourceVector,
  price: RoomResourceVector,
): boolean {
  return (
    balance[0] >= price[0] && balance[1] >= price[1] && balance[2] >= price[2]
  );
}

export function subtractRoomDecorationPrice(
  balance: RoomResourceVector,
  price: RoomResourceVector,
): RoomResourceVector {
  if (!canAffordRoomDecoration(balance, price)) {
    throw new PersonalRoomError(
      409,
      "ROOM_INSUFFICIENT_RESOURCES",
      "You do not have enough resources.",
    );
  }

  return [balance[0] - price[0], balance[1] - price[1], balance[2] - price[2]];
}
