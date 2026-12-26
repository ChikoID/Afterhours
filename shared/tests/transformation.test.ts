import { describe, expect, it } from "vitest";

import {
  createScalingMatrix,
  createRotationMatrix,
  createShearMatrix,
  composeTransformation,
  applyTransformation,
} from "../src/matrix/transformation.js";

describe("Transformation Engine", () => {
  it("menghasilkan matriks scaling", () => {
    expect(createScalingMatrix(2, 3)).toEqual([
      [2, 0],
      [0, 3],
    ]);
  });

  it("menghasilkan matriks rotasi 90 derajat", () => {
    const matrix = createRotationMatrix(90);

    expect(matrix[0][0]).toBeCloseTo(0);
    expect(matrix[0][1]).toBeCloseTo(-1);

    expect(matrix[1][0]).toBeCloseTo(1);
    expect(matrix[1][1]).toBeCloseTo(0);
  });

  it("menghasilkan matriks shear", () => {
    expect(createShearMatrix(0.5)).toEqual([
      [1, 0.5],
      [0, 1],
    ]);
  });

  it("menggabungkan matriks R x H x S", () => {
    const { combined } = composeTransformation({
      scaleX: 2,
      scaleY: 3,
      rotationDegrees: 90,
      shearX: 0.5,
    });

    expect(combined[0][0]).toBeCloseTo(0);
    expect(combined[0][1]).toBeCloseTo(-3);

    expect(combined[1][0]).toBeCloseTo(2);
    expect(combined[1][1]).toBeCloseTo(1.5);
  });

  it("mengubah koordinat objek", () => {
    const matrix = createScalingMatrix(2, 3);

    const points = [
      [1, 2],
      [3, 4],
    ];

    expect(applyTransformation(matrix, points)).toEqual([
      [2, 4],
      [9, 12],
    ]);
  });

  it("mempertahankan koordinat pada transformasi identitas", () => {
    const { combined } = composeTransformation({
      scaleX: 1,
      scaleY: 1,
      rotationDegrees: 0,
      shearX: 0,
    });

    const points = [
      [-1, 1, 1, -1],
      [-1, -1, 1, 1],
    ];

    expect(applyTransformation(combined, points)).toEqual(points);
  });

  it("menolak koordinat yang tidak berdimensi dua", () => {
    expect(() =>
      applyTransformation(
        [
          [1, 0],
          [0, 1],
        ],
        [[1, 2, 3]],
      ),
    ).toThrow();
  });

  it("menolak ukuran matriks transformasi yang salah", () => {
    expect(() =>
      applyTransformation(
        [
          [1, 0, 0],
          [0, 1, 0],
        ],
        [[1], [2]],
      ),
    ).toThrow();
  });

  it("menolak parameter yang tidak valid", () => {
    expect(() => createScalingMatrix(NaN, 1)).toThrow();

    expect(() => createRotationMatrix(Infinity)).toThrow();

    expect(() => createShearMatrix(NaN)).toThrow();
  });

  it("mengizinkan scaling nol", () => {
    expect(createScalingMatrix(0, 1)).toEqual([
      [0, 0],
      [0, 1],
    ]);
  });
});
