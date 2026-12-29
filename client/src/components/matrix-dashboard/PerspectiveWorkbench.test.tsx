import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import PerspectiveWorkbench from "@/components/matrix-dashboard/PerspectiveWorkbench";

vi.mock("@/services/matrix.service", () => ({
  matrixService: {
    calculatePerspective: vi.fn(),
  },
}));

describe("PerspectiveWorkbench", () => {
  it("renders the interactive perspective dashboard", () => {
    render(<PerspectiveWorkbench />);

    expect(screen.getByText("Perbandingan perspektif")).toBeTruthy();

    expect(screen.getAllByRole("slider")).toHaveLength(8);

    expect(screen.getByText("Cosine Similarity")).toBeTruthy();

    expect(
      screen.getByRole("heading", { name: "Gram Matrix (G)" }),
    ).toBeTruthy();
  });

  it("handles zero vectors without crashing", () => {
    render(<PerspectiveWorkbench />);

    const sliders = screen.getAllByRole("slider");

    sliders.slice(0, 4).forEach((slider) => {
      fireEvent.change(slider, {
        target: { value: "0" },
      });
    });

    expect(screen.getByRole("alert").textContent).toContain(
      "Cosine Similarity tidak terdefinisi untuk vektor nol.",
    );

    expect(screen.queryByText("Cosine Similarity")).toBeNull();
  });
});
