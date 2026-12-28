import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";

import ProductionMatrixWorkbench from "@/components/matrix-dashboard/ProductionMatrixWorkbench";

import { personalRoomService } from "@/services/personal-room.service";

import type { RoomDecoration } from "@/types/personal-room";

vi.mock("@/services/personal-room.service", () => ({
  personalRoomService: {
    getCatalog: vi.fn(),
    previewProduction: vi.fn(),
  },
}));

const CATALOG: RoomDecoration[] = [
  {
    id: 1,
    slug: "moon-lamp",
    name: "Moon Lamp",
    description: "A warm lamp.",
    category: "lighting",
    price: [10, 5, 0],
    production: [2, 1, 0],
    isStarter: true,
    sortOrder: 1,
  },
  {
    id: 2,
    slug: "sage-plant",
    name: "Sage Plant",
    description: "A peaceful plant.",
    category: "plant",
    price: [10, 0, 5],
    production: [1, 0, 2],
    isStarter: true,
    sortOrder: 2,
  },
];

describe("ProductionMatrixWorkbench", () => {
  beforeEach(() => {
    vi.mocked(personalRoomService.getCatalog).mockResolvedValue(CATALOG);
  });

  it("calculates starter decoration production", async () => {
    render(<ProductionMatrixWorkbench />);

    const region = await screen.findByRole("region", {
      name: "Production per Minute values",
    });

    const values = within(region)
      .getAllByRole("cell")
      .map((cell) => cell.textContent);

    expect(values).toEqual(["3", "1", "2"]);
  });

  it("limits idle production to 480 minutes", async () => {
    render(<ProductionMatrixWorkbench />);

    const slider = await screen.findByRole("slider");

    fireEvent.change(slider, {
      target: { value: "600" },
    });

    expect(
      screen.getByText("Production is limited to 480 minutes."),
    ).toBeTruthy();

    const region = screen.getByRole("region", {
      name: "Accumulated Resources values",
    });

    const values = within(region)
      .getAllByRole("cell")
      .map((cell) => cell.textContent);

    expect(values).toEqual(["1440", "480", "960"]);
  });

  it("produces zero resources without decorations", async () => {
    render(<ProductionMatrixWorkbench />);

    const clearButton = await screen.findByRole("button", {
      name: "Clear selection",
    });

    fireEvent.click(clearButton);

    const region = screen.getByRole("region", {
      name: "Production per Minute values",
    });

    const values = within(region)
      .getAllByRole("cell")
      .map((cell) => cell.textContent);

    expect(values).toEqual(["0", "0", "0"]);
  });
});
