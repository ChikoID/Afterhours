import { describe, expect, it } from "vitest";

import { parseStorySlug } from "../src/services/interactive-story.service.js";

describe("Interactive Story Service", () => {
  it.each(["the-last-cup", "unspoken-words", "a-quiet-tomorrow"])(
    "accepts valid slug: %s",
    (slug) => {
      expect(parseStorySlug(slug)).toBe(slug);
    },
  );

  it.each([
    "",
    "The Last Cup",
    "The-Last-Cup",
    "-invalid",
    "invalid-",
    "invalid--slug",
    "../story",
    "a".repeat(81),
    null,
    undefined,
    123,
  ])("rejects invalid slug: %s", (slug) => {
    expect(parseStorySlug(slug)).toBeNull();
  });
});
