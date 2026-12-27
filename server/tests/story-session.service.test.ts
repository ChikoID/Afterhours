import { describe, expect, it } from "vitest";

import {
  parseSessionId,
  parseStartSession,
  parseSessionChoice,
  parseSessionRestart,
  assertSessionRevision,
  StorySessionError,
} from "../src/services/story-session.service.js";

describe("Story Session Service", () => {
  it("accepts a valid session ID", () => {
    expect(parseSessionId("1")).toBe(1);
  });

  it("rejects invalid session IDs", () => {
    const values = ["0", "-1", "1.5", "abc", "4294967296", null];

    values.forEach((value) => {
      expect(parseSessionId(value)).toBeNull();
    });
  });

  it("accepts a valid start request", () => {
    expect(
      parseStartSession({
        slug: "the-last-cup",
      }),
    ).toEqual({
      slug: "the-last-cup",
    });
  });

  it("rejects an invalid story slug", () => {
    expect(
      parseStartSession({
        slug: "../story",
      }),
    ).toBeNull();
  });

  it("accepts a valid choice request", () => {
    expect(
      parseSessionChoice({
        choiceId: 1,
        expectedRevision: 0,
      }),
    ).toEqual({
      choiceId: 1,
      expectedRevision: 0,
    });
  });

  it("rejects invalid choice requests", () => {
    const invalid = [
      { choiceId: 0, expectedRevision: 0 },
      { choiceId: "1", expectedRevision: 0 },
      { choiceId: 1, expectedRevision: -1 },
      { choiceId: 1 },
      { choiceId: 1, expectedRevision: 0.5 },
    ];

    invalid.forEach((value) => {
      expect(parseSessionChoice(value)).toBeNull();
    });
  });

  it("validates restart revision", () => {
    expect(
      parseSessionRestart({
        expectedRevision: 2,
      }),
    ).toEqual({
      expectedRevision: 2,
    });

    expect(
      parseSessionRestart({
        expectedRevision: -1,
      }),
    ).toBeNull();
  });

  it("accepts a matching revision", () => {
    expect(() => {
      assertSessionRevision(2, 2);
    }).not.toThrow();
  });

  it("rejects stale revisions", () => {
    expect(() => {
      assertSessionRevision(2, 1);
    }).toThrow(StorySessionError);
  });
});
