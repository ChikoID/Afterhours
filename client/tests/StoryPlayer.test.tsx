import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TypewriterText } from "@/components/story-player/TypewriterText";
import { StoryChoiceList } from "@/components/story-player/StoryChoiceList";

vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>();

  return {
    ...actual,
    useReducedMotion: () => false,
  };
});

afterEach(() => {
  cleanup();
});

describe("TypewriterText", () => {
  it("allows users to display the full narrative", () => {
    const narrative = "Some stories need time to be told.";

    render(<TypewriterText text={narrative} speed={1000} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Tampilkan teks lengkap",
      }),
    );

    expect(
      screen.getByText(narrative, {
        selector: 'p[aria-hidden="true"]',
      }),
    ).toBeTruthy();

    expect(
      screen.queryByRole("button", {
        name: "Tampilkan teks lengkap",
      }),
    ).toBeNull();
  });
});

describe("StoryChoiceList", () => {
  const choices = [
    {
      id: 1,
      label: "Open your notebook",
    },
    {
      id: 2,
      label: "Reach out to a friend",
    },
  ];

  it("sends the selected choice id", () => {
    const onChoose = vi.fn();

    render(<StoryChoiceList choices={choices} onChoose={onChoose} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Reach out to a friend",
      }),
    );

    expect(onChoose).toHaveBeenCalledOnce();
    expect(onChoose).toHaveBeenCalledWith(2);
  });

  it("prevents choices while a request is processing", () => {
    const onChoose = vi.fn();

    render(<StoryChoiceList choices={choices} disabled onChoose={onChoose} />);

    const button = screen.getByRole("button", {
      name: "Open your notebook",
    }) as HTMLButtonElement;

    expect(button.disabled).toBe(true);

    fireEvent.click(button);

    expect(onChoose).not.toHaveBeenCalled();
  });

  it("handles a scene without choices", () => {
    render(<StoryChoiceList choices={[]} onChoose={vi.fn()} />);

    expect(screen.queryByRole("button")).toBeNull();

    expect(
      screen.getByText("Tidak ada pilihan untuk adegan ini."),
    ).toBeTruthy();
  });
});
