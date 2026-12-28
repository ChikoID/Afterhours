import { describe, expect, it } from "vitest";

import {
  parseRoomProductionPreview,
  prepareRoomProductionPreview,
} from "../src/services/room-production.service.js";

import type { RoomProductionDecoration } from "@afterhours/matrix";

const decorations: RoomProductionDecoration[] = [
  {
    id: 10,
    production: [2, 1, 0],
  },
  {
    id: 20,
    production: [1, 0, 2],
  },
];

describe("Room Production Preview Validation", () => {
  it("accepts valid decoration IDs and duration", () => {
    expect(
      parseRoomProductionPreview({
        decorationIds: [10, 20],
        elapsedMinutes: 60,
      }),
    ).toEqual({
      decorationIds: [10, 20],
      elapsedMinutes: 60,
    });
  });

  it("accepts an empty decoration list", () => {
    expect(
      parseRoomProductionPreview({
        decorationIds: [],
        elapsedMinutes: 0,
      }),
    ).toEqual({
      decorationIds: [],
      elapsedMinutes: 0,
    });
  });

  it("rejects malformed requests", () => {
    const invalidInputs = [
      null,
      [],
      {},
      {
        decorationIds: [1, 1],
        elapsedMinutes: 60,
      },
      {
        decorationIds: ["1"],
        elapsedMinutes: 60,
      },
      {
        decorationIds: [1],
        elapsedMinutes: -1,
      },
      {
        decorationIds: [1],
        elapsedMinutes: 1.5,
      },
      {
        decorationIds: [1],
        elapsedMinutes: Infinity,
      },
      {
        decorationIds: [1],
        elapsedMinutes: "60",
      },
    ];

    for (const input of invalidInputs) {
      expect(parseRoomProductionPreview(input)).toBeNull();
    }
  });

  it("does not use production values supplied by the client", () => {
    expect(
      parseRoomProductionPreview({
        decorationIds: [10],
        elapsedMinutes: 30,

        production: [999999, 999999, 999999],
      }),
    ).toEqual({
      decorationIds: [10],
      elapsedMinutes: 30,
    });
  });
});

describe("Room Production Preview Service", () => {
  it("calculates production using catalog values", () => {
    const result = prepareRoomProductionPreview(
      {
        decorationIds: [10, 20],
        elapsedMinutes: 60,
      },
      decorations,
    );

    expect(result).not.toBeNull();

    expect(result?.production.productionPerMinute).toEqual([3, 1, 2]);

    expect(result?.idle.produced).toEqual([180, 60, 120]);
  });

  it("rejects unavailable decorations", () => {
    const result = prepareRoomProductionPreview(
      {
        decorationIds: [999],
        elapsedMinutes: 60,
      },
      decorations,
    );

    expect(result).toBeNull();
  });

  it("applies the idle cap to previews", () => {
    const result = prepareRoomProductionPreview(
      {
        decorationIds: [10, 20],
        elapsedMinutes: 1440,
      },
      decorations,
    );

    expect(result?.idle.effectiveMinutes).toBe(480);

    expect(result?.idle.limitedByIdleCap).toBe(true);

    expect(result?.idle.produced).toEqual([1440, 480, 960]);
  });
});
