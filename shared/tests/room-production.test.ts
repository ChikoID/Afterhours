import { describe, expect, it } from "vitest";

import {
  createRoomProductionMatrix,
  createRoomActiveVector,
  calculateRoomProduction,
  calculateRoomIdleProduction,
  settleRoomProduction,
  isRoomResourceVector,
  isRoomActiveDecorationIds,
  ROOM_MAX_RESOURCE_BALANCE,
  ROOM_MAX_IDLE_MINUTES,
  ROOM_MAX_PLACEMENTS,
} from "../src/index.js";

import type { RoomProductionDecoration } from "../src/index.js";

const decorations: RoomProductionDecoration[] = [
  { id: 1, production: [2, 1, 0] },
  { id: 2, production: [1, 0, 2] },
  { id: 3, production: [3, 1, 0] },
  { id: 4, production: [1, 3, 0] },
  { id: 5, production: [0, 1, 3] },
  { id: 6, production: [2, 2, 2] },
];

describe("Room Resource Validation", () => {
  it("validates resource vectors", () => {
    expect(isRoomResourceVector([50, 20, 10])).toBe(true);

    expect(isRoomResourceVector([0, 0, 0])).toBe(true);

    expect(isRoomResourceVector([-1, 2, 3])).toBe(false);

    expect(isRoomResourceVector([1.5, 2, 3])).toBe(false);

    expect(isRoomResourceVector([1, 2])).toBe(false);

    expect(isRoomResourceVector([NaN, 2, 3])).toBe(false);

    expect(isRoomResourceVector([Infinity, 2, 3])).toBe(false);

    expect(isRoomResourceVector([ROOM_MAX_RESOURCE_BALANCE + 1, 0, 0])).toBe(
      false,
    );
  });

  it("rejects invalid and duplicated active IDs", () => {
    expect(isRoomActiveDecorationIds([1, 2])).toBe(true);

    expect(isRoomActiveDecorationIds([])).toBe(true);

    expect(isRoomActiveDecorationIds([1, 1])).toBe(false);

    expect(isRoomActiveDecorationIds([0, 2])).toBe(false);

    expect(isRoomActiveDecorationIds([1.5])).toBe(false);

    expect(isRoomActiveDecorationIds(["1"])).toBe(false);

    expect(
      isRoomActiveDecorationIds(
        Array.from(
          { length: ROOM_MAX_PLACEMENTS + 1 },
          (_, index) => index + 1,
        ),
      ),
    ).toBe(false);
  });
});

describe("Room Production Matrix", () => {
  it("creates a 3 by n production matrix", () => {
    expect(createRoomProductionMatrix(decorations)).toEqual([
      [2, 1, 3, 1, 0, 2],
      [1, 0, 1, 3, 1, 2],
      [0, 2, 0, 0, 3, 2],
    ]);
  });

  it("creates a binary activation vector", () => {
    expect(createRoomActiveVector(decorations, [1, 2])).toEqual([
      1, 1, 0, 0, 0, 0,
    ]);
  });

  it("calculates starter decoration production", () => {
    const result = calculateRoomProduction(decorations, [1, 2]);

    expect(result.productionPerMinute).toEqual([3, 1, 2]);

    expect(result.activeMatrix).toEqual([[1], [1], [0], [0], [0], [0]]);
  });

  it("calculates production with every decoration active", () => {
    const result = calculateRoomProduction(decorations, [1, 2, 3, 4, 5, 6]);

    expect(result.productionPerMinute).toEqual([9, 8, 7]);
  });

  it("returns zero when nothing is active", () => {
    const result = calculateRoomProduction(decorations, []);

    expect(result.productionPerMinute).toEqual([0, 0, 0]);
  });

  it("supports an empty catalog", () => {
    const result = calculateRoomProduction([], []);

    expect(result.productionMatrix).toEqual([[], [], []]);

    expect(result.productionPerMinute).toEqual([0, 0, 0]);
  });

  it("matches decorations by ID rather than array position", () => {
    const result = calculateRoomProduction(
      [
        { id: 20, production: [2, 1, 0] },
        { id: 10, production: [1, 0, 2] },
      ],
      [10],
    );

    expect(result.decorationIds).toEqual([20, 10]);

    expect(result.activeVector).toEqual([0, 1]);

    expect(result.productionPerMinute).toEqual([1, 0, 2]);
  });

  it("rejects unknown or duplicated decoration IDs", () => {
    expect(() => calculateRoomProduction(decorations, [999])).toThrow();

    expect(() => calculateRoomProduction(decorations, [1, 1])).toThrow();

    expect(() =>
      calculateRoomProduction([decorations[0], decorations[0]], [1]),
    ).toThrow();
  });

  it("rejects production outside permitted bounds", () => {
    expect(() =>
      createRoomProductionMatrix([
        {
          id: 1,
          production: [101, 0, 0],
        },
      ]),
    ).toThrow();
  });
});

describe("Room Idle Production", () => {
  it("calculates production for sixty minutes", () => {
    const result = calculateRoomIdleProduction([3, 1, 2], 60);

    expect(result.produced).toEqual([180, 60, 120]);

    expect(result.effectiveMinutes).toBe(60);

    expect(result.limitedByIdleCap).toBe(false);
  });

  it("limits offline production to eight hours", () => {
    const result = calculateRoomIdleProduction([3, 1, 2], 1440);

    expect(result.effectiveMinutes).toBe(ROOM_MAX_IDLE_MINUTES);

    expect(result.limitedByIdleCap).toBe(true);

    expect(result.produced).toEqual([1440, 480, 960]);
  });

  it("does not produce resources for zero minutes", () => {
    const result = calculateRoomIdleProduction([3, 1, 2], 0);

    expect(result.produced).toEqual([0, 0, 0]);
  });

  it("rejects invalid idle durations", () => {
    for (const value of [-1, 1.5, NaN, Infinity]) {
      expect(() => calculateRoomIdleProduction([3, 1, 2], value)).toThrow();
    }
  });
});

describe("Room Resource Settlement", () => {
  it("calculates the next balance", () => {
    const result = settleRoomProduction({
      balance: [50, 20, 10],

      productionPerMinute: [3, 1, 2],

      lastSettledAtMs: 0,

      nowMs: 60 * 60_000,
    });

    expect(result.previousBalance).toEqual([50, 20, 10]);

    expect(result.credited).toEqual([180, 60, 120]);

    expect(result.nextBalance).toEqual([230, 80, 130]);
  });

  it("limits balances and reports overflow", () => {
    const result = settleRoomProduction({
      balance: [999_999, 999_998, 999_997],

      productionPerMinute: [3, 1, 2],

      lastSettledAtMs: 0,

      nowMs: 60_000,
    });

    expect(result.credited).toEqual([1, 1, 2]);

    expect(result.overflow).toEqual([2, 0, 0]);

    expect(result.nextBalance).toEqual([1_000_000, 999_999, 999_999]);
  });

  it("preserves unfinished minutes", () => {
    const result = settleRoomProduction({
      balance: [0, 0, 0],

      productionPerMinute: [3, 1, 2],

      lastSettledAtMs: 0,

      nowMs: 90_000,
    });

    expect(result.effectiveMinutes).toBe(1);

    expect(result.nextSettledAtMs).toBe(60_000);

    const next = settleRoomProduction({
      balance: result.nextBalance,

      productionPerMinute: [3, 1, 2],

      lastSettledAtMs: result.nextSettledAtMs,

      nowMs: 120_000,
    });

    expect(next.nextBalance).toEqual([6, 2, 4]);
  });

  it("discards elapsed time beyond the idle cap", () => {
    const nowMs = 1440 * 60_000;

    const result = settleRoomProduction({
      balance: [0, 0, 0],

      productionPerMinute: [3, 1, 2],

      lastSettledAtMs: 0,

      nowMs,
    });

    expect(result.nextSettledAtMs).toBe(nowMs);

    const repeated = settleRoomProduction({
      balance: result.nextBalance,

      productionPerMinute: [3, 1, 2],

      lastSettledAtMs: result.nextSettledAtMs,

      nowMs,
    });

    expect(repeated.credited).toEqual([0, 0, 0]);
  });

  it("rejects a clock moving backwards", () => {
    expect(() =>
      settleRoomProduction({
        balance: [0, 0, 0],

        productionPerMinute: [3, 1, 2],

        lastSettledAtMs: 120_000,

        nowMs: 60_000,
      }),
    ).toThrow();
  });

  it("does not mutate the original input balance", () => {
    const balance: [number, number, number] = [50, 20, 10];

    settleRoomProduction({
      balance,

      productionPerMinute: [3, 1, 2],

      lastSettledAtMs: 0,

      nowMs: 60_000,
    });

    expect(balance).toEqual([50, 20, 10]);
  });
});
