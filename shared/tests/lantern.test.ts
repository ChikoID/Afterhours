import { describe, expect, it } from "vitest";

import {
  emotionToTransformation,
  isLanternTransformationParams,
  calculateLanternTransformation,
} from "../src/matrix/lantern.js";

describe("Lantern Transformation", () => {
  it("menghasilkan transformasi identitas pada emosi nol", () => {
    expect(emotionToTransformation([0, 0, 0, 0])).toEqual({
      scaleX: 1,
      scaleY: 1,
      rotationDegrees: 0,
      shearX: 0,
    });
  });

  it("mengubah emosi menjadi parameter transformasi", () => {
    const result = emotionToTransformation([0.8, 0.6, 0.4, 0.2]);

    expect(result.scaleX).toBeCloseTo(1.2);
    expect(result.scaleY).toBeCloseTo(1.4);
    expect(result.rotationDegrees).toBeCloseTo(8);
    expect(result.shearX).toBeCloseTo(0.14);
  });

  it("menolak vektor emosi yang tidak valid", () => {
    expect(() => emotionToTransformation([-1, 0, 0, 0])).toThrow();
  });

  it("menerima parameter transformasi valid", () => {
    expect(
      isLanternTransformationParams({
        scaleX: 1,
        scaleY: 1.5,
        rotationDegrees: 30,
        shearX: 0.2,
      }),
    ).toBe(true);
  });

  it("menolak parameter di luar batas", () => {
    expect(
      isLanternTransformationParams({
        scaleX: 3,
        scaleY: 1,
        rotationDegrees: 0,
        shearX: 0,
      }),
    ).toBe(false);

    expect(isLanternTransformationParams(null)).toBe(false);
  });

  it("mempertahankan objek pada transformasi identitas", () => {
    const result = calculateLanternTransformation({
      scaleX: 1,
      scaleY: 1,
      rotationDegrees: 0,
      shearX: 0,
    });

    expect(result.transformedPoints).toEqual(result.originalPoints);
    expect(result.determinant).toBe(1);
    expect(result.transformedArea).toBe(3500);
  });

  it("menghasilkan perubahan koordinat dan luas yang benar", () => {
    const result = calculateLanternTransformation({
      scaleX: 2,
      scaleY: 1.5,
      rotationDegrees: 0,
      shearX: 0.5,
    });

    expect(result.determinant).toBe(3);
    expect(result.transformedArea).toBe(10500);
    expect(result.transformedPoints[0][0]).toBeCloseTo(-76.25);
    expect(result.transformedPoints[1][0]).toBeCloseTo(-52.5);
  });

  it("memvalidasi luas menggunakan koordinat polygon", () => {
    const result = calculateLanternTransformation({
      scaleX: 1.5,
      scaleY: 1.3,
      rotationDegrees: 30,
      shearX: 0.4,
    });

    const [x, y] = result.transformedPoints;
    let total = 0;

    for (let i = 0; i < x.length; i++) {
      const next = (i + 1) % x.length;

      total += x[i] * y[next] - y[i] * x[next];
    }

    const polygonArea = Math.abs(total) / 2;
    expect(polygonArea).toBeCloseTo(result.transformedArea);
  });
});
