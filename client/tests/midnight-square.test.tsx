import { afterEach, describe, expect, it, vi } from "vitest";

import { fireEvent, render, screen, within } from "@testing-library/react";

import { PerspectiveVectorEditor } from "@/components/midnight-square/PerspectiveVectorEditor";

import { PerspectiveMatrixLens } from "@/components/midnight-square/PerspectiveMatrixLens";

import { SquareThread } from "@/components/midnight-square/SquareThread";

import { SquareRealtimeContext } from "@/contexts/square-realtime-context";

import { squareService } from "@/services/square.service";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Perspective Vector Editor", () => {
  it("converts the percentage slider into a vector component", () => {
    const onChange = vi.fn();

    render(
      <PerspectiveVectorEditor
        value={[0.5, 0.5, 0.5, 0.5]}
        onChange={onChange}
      />,
    );

    const empathy = screen.getByRole("slider", {
      name: "Empathy",
    });

    fireEvent.change(empathy, {
      target: {
        value: "80",
      },
    });

    expect(onChange).toHaveBeenCalledWith([0.8, 0.5, 0.5, 0.5]);
  });

  it("rejects a zero perspective vector", () => {
    render(<PerspectiveVectorEditor value={[0, 0, 0, 0]} onChange={vi.fn()} />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Choose at least one non-zero perspective dimension.",
    );

    expect(screen.getByText("Undefined")).toBeInTheDocument();
  });

  it("disables sliders when the editor is disabled", () => {
    render(
      <PerspectiveVectorEditor
        value={[0.5, 0.5, 0, 0]}
        onChange={vi.fn()}
        disabled
      />,
    );

    for (const slider of screen.getAllByRole("slider")) {
      expect(slider).toBeDisabled();
    }
  });
});

describe("Perspective Matrix Lens", () => {
  it("displays the normalized matrix and Gram matrix correctly", () => {
    render(
      <PerspectiveMatrixLens
        reference={[0.6, 0.8, 0, 0]}
        candidate={[0.8, 0.6, 0, 0]}
        candidateTitle="A similar thought"
      />,
    );

    expect(
      screen.getByRole("table", {
        name: "Input Matrix P",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("table", {
        name: "Normalized Matrix U",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("table", {
        name: "Transposed Matrix Uᵀ",
      }),
    ).toBeInTheDocument();

    const gram = screen.getByRole("table", {
      name: "Gram Matrix G",
    });

    const values = within(gram)
      .getAllByRole("cell")
      .map((cell) => cell.textContent);

    expect(values).toEqual(["1.0000", "0.9600", "0.9600", "1.0000"]);

    expect(screen.getByText("96.00%")).toBeInTheDocument();
  });

  it("shows zero similarity for orthogonal vectors", () => {
    render(
      <PerspectiveMatrixLens
        reference={[1, 0, 0, 0]}
        candidate={[0, 1, 0, 0]}
        candidateTitle="A different perspective"
      />,
    );

    expect(screen.getByText("0.00%")).toBeInTheDocument();
  });
});

describe("Square Thread", () => {
  it("creates unique input IDs for repeated discussion instances", async () => {
    vi.spyOn(squareService, "getReplies").mockResolvedValue({
      postId: 1,
      replies: [],
      nextCursor: null,
    });

    render(
      <SquareRealtimeContext.Provider
        value={{
          connected: true,
          postsRevision: 0,
          repliesRevision: 0,
        }}
      >
        <SquareThread postId={1} />

        <SquareThread postId={1} />
      </SquareRealtimeContext.Provider>,
    );

    for (const button of screen.getAllByRole("button", {
      name: "Open discussion",
    })) {
      fireEvent.click(button);
    }

    await screen.findAllByText("Be the first to share a thoughtful response.");

    const inputs = screen.getAllByRole("textbox", {
      name: "Your response",
    });

    expect(inputs).toHaveLength(2);

    expect(inputs[0].id).not.toBe("");

    expect(inputs[1].id).not.toBe("");

    expect(inputs[0].id).not.toBe(inputs[1].id);
  });
});
