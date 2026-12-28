import { describe, expect, it } from "vitest";

import {
  parseSquareContributionKind,
  parseSquareContributionFilters,
} from "../src/services/square.service.js";

describe("Square contribution kind", () => {
  it.each(["posts", "replies"])("accepts contribution kind %s", (kind) => {
    expect(parseSquareContributionKind(kind)).toBe(kind);
  });

  it.each(["", "users", "all", "admin", null, undefined])(
    "rejects invalid kind %s",
    (kind) => {
      expect(parseSquareContributionKind(kind)).toBeNull();
    },
  );
});

describe("Square contribution filters", () => {
  it("defaults to personal posts", () => {
    expect(parseSquareContributionFilters({})).toEqual({
      kind: "posts",
      beforeId: null,
    });
  });

  it("accepts reply pagination", () => {
    expect(
      parseSquareContributionFilters({
        kind: "replies",

        beforeId: "12",
      }),
    ).toEqual({
      kind: "replies",
      beforeId: 12,
    });
  });

  it("rejects invalid cursors", () => {
    expect(
      parseSquareContributionFilters({
        beforeId: "-1",
      }),
    ).toBeNull();
  });

  it("rejects duplicate query parameters", () => {
    expect(
      parseSquareContributionFilters({
        kind: ["posts", "replies"],
      }),
    ).toBeNull();

    expect(
      parseSquareContributionFilters({
        beforeId: ["1", "2"],
      }),
    ).toBeNull();
  });

  it("ignores client-provided ownership", () => {
    expect(
      parseSquareContributionFilters({
        kind: "posts",
        userId: "999",
      }),
    ).toEqual({
      kind: "posts",
      beforeId: null,
    });
  });
});
