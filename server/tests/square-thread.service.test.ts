import { describe, expect, it } from "vitest";

import {
  parseSquareResourceId,
  parseSquareReplyInput,
  parseSquareReplyFilters,
  parseSquareReportInput,
} from "../src/services/square.service.js";

describe("Square thread validation", () => {
  it("accepts valid resource IDs", () => {
    expect(parseSquareResourceId("10")).toBe(10);
  });

  it.each(["0", "-1", "1.5", "abc", "4294967296", "", undefined])(
    "rejects invalid resource ID %s",
    (id) => {
      expect(parseSquareResourceId(id)).toBeNull();
    },
  );

  it("accepts valid replies", () => {
    expect(
      parseSquareReplyInput({
        content: "Thank you for sharing.",
      }),
    ).toEqual({
      content: "Thank you for sharing.",
    });
  });

  it("trims replies", () => {
    expect(
      parseSquareReplyInput({
        content: "  You are not alone.  ",
      }),
    ).toEqual({
      content: "You are not alone.",
    });
  });

  it("rejects empty or invalid replies", () => {
    const invalid = [
      null,
      {},
      { content: "" },
      { content: "      " },
      { content: 123 },
      { content: "a" },
      { content: "a".repeat(1001) },
    ];

    for (const input of invalid) {
      expect(parseSquareReplyInput(input)).toBeNull();
    }
  });

  it("rejects ownership injection", () => {
    expect(
      parseSquareReplyInput({
        content: "A supportive reply.",
        userId: 999,
        moderationStatus: "visible",
      }),
    ).toEqual({
      content: "A supportive reply.",
    });
  });

  it("accepts an empty reply filter", () => {
    expect(parseSquareReplyFilters({})).toEqual({
      beforeId: null,
    });
  });

  it("accepts valid cursor pagination", () => {
    expect(
      parseSquareReplyFilters({
        beforeId: "20",
      }),
    ).toEqual({
      beforeId: 20,
    });
  });

  it("rejects invalid and duplicate cursors", () => {
    expect(
      parseSquareReplyFilters({
        beforeId: "0",
      }),
    ).toBeNull();

    expect(
      parseSquareReplyFilters({
        beforeId: ["10", "20"],
      }),
    ).toBeNull();
  });
});

describe("Square moderation validation", () => {
  it.each(["privacy", "harassment", "unsafe", "other"])(
    "accepts report reason %s",
    (reason) => {
      expect(parseSquareReportInput({ reason })).toEqual({
        reason,
      });
    },
  );

  it("rejects invalid report reasons", () => {
    expect(
      parseSquareReportInput({
        reason: "unknown",
      }),
    ).toBeNull();
  });

  it("ignores client-provided reporter identity", () => {
    expect(
      parseSquareReportInput({
        reason: "privacy",
        reporterId: 999,
      }),
    ).toEqual({
      reason: "privacy",
    });
  });
});
