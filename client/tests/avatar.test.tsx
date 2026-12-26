import { useState } from "react";

import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { AVATARS, getAvatar } from "@/constants/avatars";
import type { AvatarId } from "@/constants/avatars";
import { PixelAvatar } from "@/components/profile/PixelAvatar";
import { AvatarSelector } from "@/components/profile/AvatarSelector";

interface AvatarCatalogEntry {
  id: AvatarId;
}

function AvatarSelectorTest() {
  const [avatar, setAvatar] = useState<AvatarId | null>(null);

  return <AvatarSelector value={avatar} onChange={setAvatar} />;
}

describe("Avatar Catalog", () => {
  it("memiliki enam pilihan avatar unik", () => {
    expect(AVATARS).toHaveLength(6);

    expect(
      new Set(AVATARS.map((avatar: AvatarCatalogEntry) => avatar.id)).size,
    ).toBe(6);
  });

  it("menggunakan matriks piksel 8 x 8", () => {
    for (const avatar of AVATARS) {
      expect(avatar.pixels).toHaveLength(8);

      for (const row of avatar.pixels) {
        expect(row).toHaveLength(8);

        for (const pixel of row) {
          const colorIndex = Number(pixel);

          expect(Number.isInteger(colorIndex)).toBe(true);

          expect(colorIndex).toBeGreaterThanOrEqual(0);

          expect(colorIndex).toBeLessThan(avatar.colors.length);
        }
      }
    }
  });

  it("menggunakan Luna sebagai avatar default", () => {
    expect(getAvatar(null).id).toBe("moon");
  });
});

describe("PixelAvatar Component", () => {
  it("menampilkan avatar dengan accessible name", () => {
    render(<PixelAvatar avatarId="cat" />);

    expect(
      screen.getByRole("img", {
        name: "Mochi avatar",
      }),
    ).toBeInTheDocument();
  });

  it("menerapkan size variant dan className tambahan", () => {
    render(<PixelAvatar avatarId="fox" size="lg" className="ring-4" />);

    const avatar = screen.getByRole("img", {
      name: "Maple avatar",
    });

    expect(avatar).toHaveClass("size-20");
    expect(avatar).toHaveClass("ring-4");
  });
});

describe("AvatarSelector Component", () => {
  it("berhasil memilih avatar", async () => {
    const user = userEvent.setup();

    render(<AvatarSelectorTest />);

    const option = screen.getByRole("button", {
      name: /Mochi/,
    });

    await user.click(option);

    expect(option).toHaveAttribute("aria-pressed", "true");
  });

  it("berhasil mengembalikan avatar default", async () => {
    const user = userEvent.setup();

    render(<AvatarSelectorTest />);

    const option = screen.getByRole("button", {
      name: /Mochi/,
    });

    await user.click(option);

    await user.click(
      screen.getByRole("button", {
        name: "Reset",
      }),
    );

    expect(option).toHaveAttribute("aria-pressed", "false");
  });
});
