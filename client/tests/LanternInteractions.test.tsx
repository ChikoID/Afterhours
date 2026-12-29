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
      name: /Simpan ke Kenangan/i,
    });

    fireEvent.click(button);

    await screen.findByRole("button", { name: /Disimpan di Kenangan/i });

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
        name: /Disimpan di Kenangan/i,
      }),
    );

    await screen.findByRole("button", {
      name: /Simpan ke Kenangan/i,
    });

    expect(interactionService.removeMemory).toHaveBeenCalledWith(1);
  });

  it("requires a supportive response selection", async () => {
    render(<LanternInteractions storyId={1} />);

    const button = (await screen.findByRole("button", {
      name: /Kirim dukungan/i,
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
        name: /Kukirim kehangatan/i,
      }),
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /Kirim dukungan/i,
      }),
    );

    await screen.findByText(/Kehangatanmu telah dikirim secara anonim/i);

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
      expect(screen.queryByText(/Memuat interaksi/i)).toBeNull();
    });

    expect(
      screen.queryByRole("button", {
        name: /Simpan ke Kenangan/i,
      }),
    ).toBeNull();

    expect(
      screen.queryByRole("button", {
        name: /Kirim dukungan/i,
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
        name: /Simpan ke Kenangan/i,
      }),
    );

    const alert = await screen.findByRole("alert");

    expect(alert.textContent).toContain("Terjadi kesalahan. Silakan coba lagi.");
  });
});
