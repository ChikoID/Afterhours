import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import MatrixVerification from "@/components/matrix-dashboard/MatrixVerification";

describe("MatrixVerification", () => {
  it("displays successful verification", async () => {
    const verify = vi.fn().mockResolvedValue(true);

    render(<MatrixVerification inputKey="initial" verify={verify} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Verifikasi dengan server",
      }),
    );

    expect(
      await screen.findByText("Perhitungan frontend dan backend sesuai."),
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
        name: "Verifikasi dengan server",
      }),
    );

    expect(
      await screen.findByText("Hasil perhitungan berbeda."),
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
        name: "Verifikasi dengan server",
      }),
    );

    expect(
      await screen.findByText("Gagal memverifikasi dengan server."),
    ).toBeTruthy();
  });

  it("hides old verification when input changes", async () => {
    const verify = vi.fn().mockResolvedValue(true);
    const { rerender } = render(
      <MatrixVerification inputKey="first" verify={verify} />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Verifikasi dengan server",
      }),
    );

    await screen.findByText("Perhitungan frontend dan backend sesuai.");

    rerender(<MatrixVerification inputKey="second" verify={verify} />);

    expect(
      screen.queryByText("Perhitungan frontend dan backend sesuai."),
    ).toBeNull();
  });
});
