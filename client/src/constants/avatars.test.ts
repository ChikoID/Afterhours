import { describe, expect, it } from "vitest";

import { AVATARS, AVATAR_IDS, getAvatar } from "@/constants/avatars";

describe("Pixel avatar catalog", () => {
  it("contains all 18 avatar definitions", () => {
    expect(AVATARS).toHaveLength(18);

    expect(AVATARS.map((avatar) => avatar.id)).toEqual(
      [...AVATAR_IDS],
    );
  });

  it("contains unique avatar IDs", () => {
    const ids = AVATARS.map((avatar) => avatar.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("uses valid 8x8 pixel grids", () => {
    for (const avatar of AVATARS) {
      expect(avatar.pixels).toHaveLength(8);

      for (const row of avatar.pixels) {
        expect(row).toHaveLength(8);
        expect(row).toMatch(/^[0-3]+$/);
      }

      expect(avatar.colors).toHaveLength(4);
    }
  });

  it("provides a fallback for unknown avatars", () => {
    expect(getAvatar(null).id).toBe("moon");
    expect(getAvatar("invalid").id).toBe("moon");
  });
});
