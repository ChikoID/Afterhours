import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import LanternInteractions from "@/components/interaction/LanternInteractions";

import { interactionService } from "@/services/interaction.service";

vi.mock("@/services/interaction.service", () => ({
  interactionService: {
    getStatus: vi.fn(),
    saveMemory: vi.fn(),
    removeMemory: vi.fn(),
    sendSupport: vi.fn(),
  },
}));

describe("LanternInteractions", () => {
  beforeEach(() => {
    vi.mocked(interactionService.getStatus).mockResolvedValue({
      canInteract: true,
      saved: false,
      supportKind: null,
    });
  });

  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it("saves a lantern to personal memories", async () => {
    vi.mocked(interactionService.saveMemory).mockResolvedValue({
      saved: true,
    });

    render(<LanternInteractions storyId={1} />);

    const button = await screen.findByRole("button", {
      name: /save to memories/i,
    });

    fireEvent.click(button);

    await screen.findByRole("button", { name: /saved to memories/i });

    expect(interactionService.saveMemory).toHaveBeenCalledWith(1);
  });

  it("removes an existing memory", async () => {
    vi.mocked(interactionService.getStatus).mockResolvedValue({
      canInteract: true,
      saved: true,
      supportKind: null,
    });

    vi.mocked(interactionService.removeMemory).mockResolvedValue({
      saved: false,
    });

    render(<LanternInteractions storyId={1} />);

    fireEvent.click(
      await screen.findByRole("button", {
        name: /saved to memories/i,
      }),
    );

    await screen.findByRole("button", {
      name: /save to memories/i,
    });

    expect(interactionService.removeMemory).toHaveBeenCalledWith(1);
  });

  it("requires a supportive response selection", async () => {
    render(<LanternInteractions storyId={1} />);

    const button = (await screen.findByRole("button", {
      name: /send supportive response/i,
    })) as HTMLButtonElement;

    expect(button.disabled).toBe(true);
  });

  it("sends a predefined supportive response", async () => {
    vi.mocked(interactionService.sendSupport).mockResolvedValue({
      supportKind: "warmth",
    });

    render(<LanternInteractions storyId={1} />);

    fireEvent.click(
      await screen.findByRole("button", {
        name: /sending warmth/i,
      }),
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /send supportive response/i,
      }),
    );

    await screen.findByText(/your warmth has been sent anonymously/i);

    expect(interactionService.sendSupport).toHaveBeenCalledWith(1, "warmth");
  });

  it("hides interaction controls from the owner", async () => {
    vi.mocked(interactionService.getStatus).mockResolvedValue({
      canInteract: false,
      saved: false,
      supportKind: null,
    });

    render(<LanternInteractions storyId={1} />);

    await waitFor(() => {
      expect(screen.queryByText(/loading interactions/i)).toBeNull();
    });

    expect(
      screen.queryByRole("button", {
        name: /save to memories/i,
      }),
    ).toBeNull();

    expect(
      screen.queryByRole("button", {
        name: /send supportive response/i,
      }),
    ).toBeNull();
  });

  it("shows an error when saving fails", async () => {
    vi.mocked(interactionService.saveMemory).mockRejectedValue(
      new Error("This lantern is unavailable."),
    );

    render(<LanternInteractions storyId={1} />);

    fireEvent.click(
      await screen.findByRole("button", {
        name: /save to memories/i,
      }),
    );

    const alert = await screen.findByRole("alert");

    expect(alert.textContent).toContain("This lantern is unavailable.");
  });
});
