import { describe, expect, it } from "vitest";

import {
  parseSquarePostInput,
  parseSquarePostFilters,
} from "../src/services/square.service.js";

describe("Square post validation", () => {
  const valid = {
    topicId: 1,
    title: "A midnight thought",
    content: "Everyone has a different perspective.",
  };

  it("accepts a valid anonymous post", () => {
    expect(parseSquarePostInput(valid)).toEqual({
      ...valid,
      perspective: null,
    });
  });

  it("trims title and content", () => {
    expect(
      parseSquarePostInput({
        topicId: 1,
        title: "  My thought  ",
        content: "  A different perspective.  ",
      }),
    ).toEqual({
      topicId: 1,
      title: "My thought",
      content: "A different perspective.",
      perspective: null,
    });
  });

  it("accepts a valid perspective vector", () => {
    const perspective = [0.8, 0.5, 0.6, 0.4];

    expect(
      parseSquarePostInput({
        ...valid,
        perspective,
      }),
    ).toEqual({
      ...valid,
      perspective,
    });
  });

  it("accepts an explicitly omitted perspective", () => {
    expect(
      parseSquarePostInput({
        ...valid,
        perspective: null,
      }),
    ).toEqual({
      ...valid,
      perspective: null,
    });
  });

  it("rejects invalid perspective vectors", () => {
    const invalid = [
      [],
      [1, 0, 0],
      [0, 0, 0, 0],
      [1.5, 0, 0, 0],
      [-1, 0, 0, 0],
      ["1", 0, 0, 0],
      [NaN, 0, 0, 0],
      { empathy: 1 },
    ];

    for (const perspective of invalid) {
      expect(
        parseSquarePostInput({
          ...valid,
          perspective,
        }),
      ).toBeNull();
    }
  });

  it.each([0, -1, 1.5, "1", NaN, 4_294_967_296])(
    "rejects invalid topic ID %s",
    (topicId) => {
      expect(
        parseSquarePostInput({
          ...valid,
          topicId,
        }),
      ).toBeNull();
    },
  );

  it("rejects whitespace-only content", () => {
    expect(
      parseSquarePostInput({
        ...valid,
        content: "            ",
      }),
    ).toBeNull();
  });

  it("rejects overly long content", () => {
    expect(
      parseSquarePostInput({
        ...valid,
        content: "a".repeat(2001),
      }),
    ).toBeNull();
  });

  it("does not accept client-provided ownership", () => {
    expect(
      parseSquarePostInput({
        ...valid,
        userId: 999,
        moderationStatus: "visible",
      }),
    ).toEqual({
      ...valid,
      perspective: null,
    });
  });
});

describe("Square post filters", () => {
  it("accepts an empty filter", () => {
    expect(parseSquarePostFilters({})).toEqual({
      topicId: null,
      beforeId: null,
    });
  });

  it("parses a valid topic and cursor", () => {
    expect(
      parseSquarePostFilters({
        topicId: "2",
        beforeId: "15",
      }),
    ).toEqual({
      topicId: 2,
      beforeId: 15,
    });
  });

  it.each(["0", "-1", "1.5", "abc", ""])(
    "rejects invalid cursor %s",
    (beforeId) => {
      expect(parseSquarePostFilters({ beforeId })).toBeNull();
    },
  );

  it("rejects duplicate query parameters", () => {
    expect(
      parseSquarePostFilters({
        topicId: ["1", "2"],
      }),
    ).toBeNull();
  });
});
