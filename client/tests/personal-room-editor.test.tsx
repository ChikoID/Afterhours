import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { RoomDecorationEditor } from "@/components/personal-room/RoomDecorationEditor";
import { createPlacementDraft, ROOM_CELLS } from "@/components/personal-room/roomGrid";
import type { PersonalRoom, RoomDecoration } from "@/types/personal-room";

vi.mock(
  "@/components/personal-room/RoomIdleCollection",
  () => ({
    RoomIdleCollection: () => null,
  }),
);

const moon: RoomDecoration = {
  id: 1, slug: "moon-lamp", name: "Moon Lamp", description: "Golden light.",
  category: "lighting", price: [0, 0, 0], production: [2, 1, 0],
  isStarter: true, sortOrder: 1,
};
const plant: RoomDecoration = {
  ...moon, id: 2, slug: "sage-plant", name: "Sage Plant", category: "plant", production: [1, 0, 2],
};
const room: PersonalRoom = {
  balance: [50, 20, 10], productionPerMinute: [3, 1, 2], revision: 0,
  lastSettledAt: "2026-12-28T00:00:00.000Z",
  inventory: [{ decoration: moon, isActive: true }, { decoration: plant, isActive: true }],
  placements: [
    { decorationId: 1, gridX: 1, gridY: 4, rotationDegrees: 0, scalePercent: 100 },
    { decorationId: 2, gridX: 6, gridY: 4, rotationDegrees: 0, scalePercent: 100 },
  ],
};

function setup() {
  const onSave = vi.fn(async () => true);
  const onRemove = vi.fn(async () => true);
  render(<MemoryRouter><RoomDecorationEditor room={room} catalog={[moon, plant]}
    selectedId={1} onSelect={vi.fn()} disabled={false} onSave={onSave}
    onRemove={onRemove} onUnlock={vi.fn(async () => true)}
    onCollect={vi.fn(async () => true)} /></MemoryRouter>);
  return { onSave, onRemove };
}

describe("personal room editor", () => {
  it("creates exactly 48 unique tiles and selects a free anchor", () => {
    expect(ROOM_CELLS).toHaveLength(48);
    expect(new Set(ROOM_CELLS.map((cell) => cell.gridX + ":" + cell.gridY)).size).toBe(48);
    const draft = createPlacementDraft(3, room.placements);
    expect(draft).toMatchObject({ decorationId: 3, rotationDegrees: 0, scalePercent: 100 });
    expect(room.placements.some((item) => item.gridX === draft?.gridX && item.gridY === draft?.gridY)).toBe(false);
  });

  it("prevents using a tile occupied by another decoration", () => {
    setup();
    expect(screen.getByRole("button", { name: "Petak 7, 5: Sage Plant" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Simpan posisi" })).toBeDisabled();
  });

  it("previews tile and transform changes without saving until requested", () => {
    const { onSave } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Petak 4, 5" }));
    fireEvent.change(screen.getByRole("slider", { name: "Rotasi" }), { target: { value: "20" } });
    fireEvent.change(screen.getByRole("slider", { name: "Ukuran" }), { target: { value: "120" } });
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Simpan posisi" }));
    expect(onSave).toHaveBeenCalledWith({ decorationId: 1, gridX: 3, gridY: 4, rotationDegrees: 20, scalePercent: 120 });
  });

  it("returns decoration to inventory rather than deleting ownership", () => {
    const { onRemove } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Kembalikan ke inventaris" }));
    expect(onRemove).toHaveBeenCalledWith(1);
  });
});
