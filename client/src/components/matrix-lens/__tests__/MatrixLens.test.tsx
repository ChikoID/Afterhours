import { afterEach, describe, expect, it } from "vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import type { EmotionVector } from "@afterhours/matrix";

import MatrixLens from "@/components/matrix-lens/MatrixLens";

const emotions: EmotionVector = [0.8, 0.6, 0.3, 0.2];

describe("MatrixLens", () => {
  afterEach(cleanup);

  it("opens and closes the matrix explanation", () => {
    render(<MatrixLens emotions={emotions} />);

    expect(screen.queryByText("Color Matrix")).toBeNull();

    fireEvent.click(
      screen.getByRole("button", {
        name: /matrix lens/i,
      }),
    );

    expect(screen.getByText("Color Matrix")).toBeTruthy();

    expect(screen.getByText("Linear Transformation")).toBeTruthy();

    expect(screen.getByText("Determinant")).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", {
        name: /matrix lens/i,
      }),
    );

    expect(screen.queryByText("Color Matrix")).toBeNull();
  });

  it("displays cosine similarity when a reference exists", () => {
    render(<MatrixLens emotions={emotions} referenceEmotions={emotions} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /matrix lens/i,
      }),
    );

    expect(screen.getByText("Cosine Similarity")).toBeTruthy();

    expect(screen.getByText("100.00%")).toBeTruthy();
  });

  it("enables and resets experiment mode", () => {
    render(<MatrixLens emotions={emotions} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: /matrix lens/i,
      }),
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /try experiment/i,
      }),
    );

    expect(screen.getByText("Experiment mode")).toBeTruthy();

    expect(screen.getAllByRole("slider")).toHaveLength(4);

    fireEvent.click(
      screen.getByRole("button", {
        name: /reset to original/i,
      }),
    );

    expect(screen.getByText("Original story")).toBeTruthy();

    expect(screen.queryAllByRole("slider")).toHaveLength(0);

    expect(emotions).toEqual([0.8, 0.6, 0.3, 0.2]);
  });
});
