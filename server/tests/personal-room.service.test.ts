import { describe, expect, it } from "vitest";

import {
  isRoomRevision,
  parseRoomDecorationId,
  parseRoomRevisionQuery,
  parseUnlockRoomDecorationInput,
  parseUpsertRoomPlacementInput,
  canAffordRoomDecoration,
  subtractRoomDecorationPrice,
  PersonalRoomError,
} from "../src/services/personal-room.service.js";

const validPlacement = {
  gridX: 2,
  gridY: 3,
  rotationDegrees: 30,
  scalePercent: 120,
  expectedRevision: 0,
};

describe("Personal Room Validation", () => {
  it("accepts valid decoration IDs", () => {
    expect(parseRoomDecorationId("1")).toBe(1);

    expect(parseRoomDecorationId("4294967295")).toBe(4294967295);
  });

  it("rejects invalid decoration IDs", () => {
    for (const value of [
      undefined,
      "",
      "0",
      "-1",
      "1.5",
      "invalid",
      "4294967296",
      ["1"],
    ]) {
      expect(parseRoomDecorationId(value)).toBeNull();
    }
  });

  it("validates room revisions", () => {
    expect(isRoomRevision(0)).toBe(true);

    expect(isRoomRevision(10)).toBe(true);

    expect(isRoomRevision(-1)).toBe(false);

    expect(isRoomRevision(1.5)).toBe(false);

    expect(isRoomRevision("1")).toBe(false);

    expect(isRoomRevision(4294967296)).toBe(false);
  });

  it("parses revision query parameters", () => {
    expect(parseRoomRevisionQuery("0")).toBe(0);

    expect(parseRoomRevisionQuery("5")).toBe(5);

    expect(parseRoomRevisionQuery("invalid")).toBeNull();

    expect(parseRoomRevisionQuery(["1", "2"])).toBeNull();
  });

  it("validates unlock requests", () => {
    expect(
      parseUnlockRoomDecorationInput({
        decorationId: 3,
        expectedRevision: 0,
      }),
    ).toEqual({
      decorationId: 3,
      expectedRevision: 0,
    });

    expect(
      parseUnlockRoomDecorationInput({
        decorationId: 3,
      }),
    ).toBeNull();

    expect(
      parseUnlockRoomDecorationInput({
        decorationId: -1,
        expectedRevision: 0,
      }),
    ).toBeNull();
  });

  it("accepts a valid room placement", () => {
    expect(parseUpsertRoomPlacementInput(validPlacement)).toEqual(
      validPlacement,
    );
  });

  it("accepts placement boundary values", () => {
    expect(
      parseUpsertRoomPlacementInput({
        gridX: 7,
        gridY: 5,
        rotationDegrees: 180,
        scalePercent: 150,
        expectedRevision: 0,
      }),
    ).not.toBeNull();

    expect(
      parseUpsertRoomPlacementInput({
        gridX: 0,
        gridY: 0,
        rotationDegrees: -180,
        scalePercent: 50,
        expectedRevision: 0,
      }),
    ).not.toBeNull();
  });

  it("rejects placements outside the room grid", () => {
    for (const input of [
      { ...validPlacement, gridX: -1 },
      { ...validPlacement, gridX: 8 },
      { ...validPlacement, gridY: -1 },
      { ...validPlacement, gridY: 6 },
      { ...validPlacement, gridX: 1.5 },
    ]) {
      expect(parseUpsertRoomPlacementInput(input)).toBeNull();
    }
  });

  it("rejects invalid rotation and scaling", () => {
    for (const input of [
      {
        ...validPlacement,
        rotationDegrees: 181,
      },
      {
        ...validPlacement,
        rotationDegrees: -181,
      },
      {
        ...validPlacement,
        scalePercent: 49,
      },
      {
        ...validPlacement,
        scalePercent: 151,
      },
    ]) {
      expect(parseUpsertRoomPlacementInput(input)).toBeNull();
    }
  });

  it("rejects incomplete placement requests", () => {
    expect(parseUpsertRoomPlacementInput(null)).toBeNull();

    expect(parseUpsertRoomPlacementInput([])).toBeNull();

    expect(
      parseUpsertRoomPlacementInput({
        gridX: 1,
        gridY: 2,
      }),
    ).toBeNull();
  });
});

describe("Personal Room Resource Spending", () => {
  it("checks whether resources are sufficient", () => {
    expect(canAffordRoomDecoration([150, 50, 30], [120, 30, 20])).toBe(true);

    expect(canAffordRoomDecoration([50, 20, 10], [120, 30, 20])).toBe(false);
  });

  it("requires enough of every resource", () => {
    expect(canAffordRoomDecoration([999, 999, 0], [120, 30, 20])).toBe(false);
  });

  it("subtracts decoration prices correctly", () => {
    expect(subtractRoomDecorationPrice([150, 50, 30], [120, 30, 20])).toEqual([
      30, 20, 10,
    ]);
  });

  it("allows the balance to become zero", () => {
    expect(subtractRoomDecorationPrice([120, 30, 20], [120, 30, 20])).toEqual([
      0, 0, 0,
    ]);
  });

  it("rejects insufficient resources", () => {
    expect(() => subtractRoomDecorationPrice([0, 0, 0], [120, 30, 20])).toThrow(
      PersonalRoomError,
    );
  });

  it("does not mutate the supplied balance", () => {
    const balance: [number, number, number] = [150, 50, 30];

    subtractRoomDecorationPrice(balance, [120, 30, 20]);

    expect(balance).toEqual([150, 50, 30]);
  });
});
