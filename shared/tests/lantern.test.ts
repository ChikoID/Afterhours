import { describe, expect, it } from "vitest";

import { calculateLantern, LANTERN_BASE_AREA } from "../src/matrix/lantern.js";

describe("Matrix-Driven Lantern Generator", () => {
  it("menghasilkan lentera netral untuk zero vector", () => {
    const lantern = calculateLantern([0, 0, 0, 0]);

    expect(lantern.color.hex.toUpperCase()).toBe("#F4D5A0");

    expect(lantern.matrices.combined).toEqual([
      [1, 0],
      [0, 1],
    ]);

    expect(lantern.determinant).toBeCloseTo(1);

    expect(lantern.transformedArea).toBeCloseTo(LANTERN_BASE_AREA);
  });

  it("menghasilkan warna hope yang sesuai matriks RGB", () => {
    const lantern = calculateLantern([0, 0, 1, 0]);

    expect(lantern.color.rgb).toEqual([255, 183, 90]);

    expect(lantern.params.scaleX).toBeCloseTo(1.25);

    expect(lantern.determinant).toBeCloseTo(1.25);
  });

  it("menghasilkan rotasi sesuai kombinasi emosi", () => {
    const lantern = calculateLantern([1, 0, 0, 0]);

    expect(lantern.params.rotationDegrees).toBe(-12);
  });

  it("menghasilkan shear sesuai kombinasi emosi", () => {
    const lantern = calculateLantern([0, 1, 0, 0]);

    expect(lantern.params.shearX).toBeCloseTo(0.22);
  });

  it("menghitung determinan dari matriks gabungan", () => {
    const lantern = calculateLantern([0.3, 0.7, 0.5, 0.2]);

    expect(lantern.determinant).toBeCloseTo(1.380225);
  });

  it("menghitung perubahan luas badan lentera", () => {
    const lantern = calculateLantern([0.3, 0.7, 0.5, 0.2]);

    expect(lantern.transformedArea).toBeCloseTo(
      LANTERN_BASE_AREA * Math.abs(lantern.determinant),
    );
  });

  it("menghasilkan karakteristik lentera yang konsisten", () => {
    const first = calculateLantern([0.5, 0.3, 0.7, 0.2]);

    const second = calculateLantern([0.5, 0.3, 0.7, 0.2]);

    expect(first).toEqual(second);
  });

  it("menolak nilai emosi di luar rentang", () => {
    expect(() => calculateLantern([1.2, 0, 0, 0])).toThrow();
  });
});
