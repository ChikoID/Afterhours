import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import MatrixVerification from "@/components/matrix-dashboard/MatrixVerification";

describe("MatrixVerification", () => {
  it("displays successful verification", async () => {
    const verify = vi.fn().mockResolvedValue(true);

    render(<MatrixVerification inputKey="initial" verify={verify} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Verify with Server",
      }),
    );

    expect(
      await screen.findByText("Frontend and backend calculations match."),
    ).toBeTruthy();

    expect(verify).toHaveBeenCalledTimes(1);
  });

  it("displays mismatched calculations", async () => {
    render(
      <MatrixVerification
        inputKey="initial"
        verify={vi.fn().mockResolvedValue(false)}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Verify with Server",
      }),
    );

    expect(
      await screen.findByText("Calculation results do not match."),
    ).toBeTruthy();
  });

  it("handles server errors", async () => {
    render(
      <MatrixVerification
        inputKey="initial"
        verify={vi.fn().mockRejectedValue(new Error("Network error"))}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Verify with Server",
      }),
    );

    expect(
      await screen.findByText("Unable to verify with the server."),
    ).toBeTruthy();
  });

  it("hides old verification when input changes", async () => {
    const verify = vi.fn().mockResolvedValue(true);

    const { rerender } = render(
      <MatrixVerification inputKey="first" verify={verify} />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Verify with Server",
      }),
    );

    await screen.findByText("Frontend and backend calculations match.");

    rerender(<MatrixVerification inputKey="second" verify={verify} />);

    expect(
      screen.queryByText("Frontend and backend calculations match."),
    ).toBeNull();
  });
});
