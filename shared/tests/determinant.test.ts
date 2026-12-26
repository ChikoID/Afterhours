import { describe, expect, it } from "vitest";

import {
  determinant2x2,
  calculateAreaScale,
  calculateTransformedArea,
} from "../src/matrix/determinant.js";

import { composeTransformation } from "../src/matrix/transformation.js";

describe("Determinant Engine", () => {
  it("menghitung determinan matriks 2x2", () => {
    expect(
      determinant2x2([
        [4, 2],
        [1, 3],
      ]),
    ).toBe(10);
  });

  it("menghasilkan determinan negatif", () => {
    expect(
      determinant2x2([
        [-1, 0],
        [0, 1],
      ]),
    ).toBe(-1);
  });

  it("menghasilkan determinan nol", () => {
    expect(
      determinant2x2([
        [0, 0],
        [0, 1],
      ]),
    ).toBe(0);
  });

  it("menghasilkan faktor luas absolut", () => {
    expect(
      calculateAreaScale([
        [-2, 0],
        [0, 3],
      ]),
    ).toBe(6);
  });

  it("menghitung luas objek setelah transformasi", () => {
    expect(
      calculateTransformedArea(
        [
          [2, 0],
          [0, 3],
        ],
        100,
      ),
    ).toBe(600);
  });

  it("memvalidasi determinan transformasi gabungan", () => {
    const { combined } = composeTransformation({
      scaleX: 2,
      scaleY: 3,
      rotationDegrees: 45,
      shearX: 0.5,
    });

    expect(determinant2x2(combined)).toBeCloseTo(6);
  });

  it("menolak matriks yang bukan 2x2", () => {
    expect(() =>
      determinant2x2([
        [1, 2, 3],
        [4, 5, 6],
      ]),
    ).toThrow();
  });

  it("menolak luas awal yang tidak valid", () => {
    expect(() =>
      calculateTransformedArea(
        [
          [1, 0],
          [0, 1],
        ],
        -100,
      ),
    ).toThrow();

    expect(() =>
      calculateTransformedArea(
        [
          [1, 0],
          [0, 1],
        ],
        Infinity,
      ),
    ).toThrow();
  });
});
