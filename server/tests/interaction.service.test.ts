import { describe, expect, it } from "vitest";

import { parseSupportKind } from "../src/services/interaction.service.js";

describe("Supportive Response Validation", () => {
  it.each(["heard", "together", "warmth", "time", "peace"])(
    "accepts support kind %s",
    (kind) => {
      expect(parseSupportKind(kind)).toBe(kind);
    },
  );

  it.each(["", "like", "custom_message", "invalid", null, undefined, 123, {}])(
    "rejects invalid support kind %s",
    (kind) => {
      expect(parseSupportKind(kind)).toBeNull();
    },
  );
});
