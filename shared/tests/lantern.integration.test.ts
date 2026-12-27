import { describe, expect, it } from "vitest";

import {
  EMOTION_COLOR_MATRIX,
  calculateLantern,
  type EmotionVector,
} from "../src/index.js";

const emotions: EmotionVector = [0.8, 0.6, 0.3, 0.2];

describe("Matrix-Driven Lantern Integration", () => {
  it("generates a valid RGB color", () => {
    const result = calculateLantern(emotions);

    expect(result.color.hex).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it("normalizes non-zero emotion vectors", () => {
    const result = calculateLantern(emotions);

    const sum = result.color.normalized.reduce(
      (total, value) => total + value,
      0,
    );

    expect(sum).toBeCloseTo(1, 8);
  });

  it("produces RGB through matrix multiplication", () => {
    const result = calculateLantern(emotions);

    const normalized = result.color.normalized;

    const expectedRgb = EMOTION_COLOR_MATRIX.map((row) =>
      row.reduce((sum, value, index) => sum + value * normalized[index], 0),
    );

    const rawRgb = result.color.rawRgb;
    if (rawRgb === null) {
      throw new Error("Expected raw RGB values to be available");
    }

    expectedRgb.forEach((value, index) => {
      expect(rawRgb[index]).toBeCloseTo(value, 6);
    });
  });

  it("generates a 2x2 combined transformation", () => {
    const result = calculateLantern(emotions);

    expect(result.matrices.combined).toHaveLength(2);

    result.matrices.combined.forEach((row) => {
      expect(row).toHaveLength(2);

      row.forEach((value) => {
        expect(Number.isFinite(value)).toBe(true);
      });
    });
  });

  it("calculates determinant consistently", () => {
    const result = calculateLantern(emotions);

    const [[a, b], [c, d]] = result.matrices.combined;

    const expected = a * d - b * c;

    expect(result.determinant).toBeCloseTo(expected, 8);
  });

  it("calculates transformed area correctly", () => {
    const result = calculateLantern(emotions);

    expect(result.baseArea).toBe(48 * 64);

    expect(result.areaScale).toBeCloseTo(Math.abs(result.determinant), 8);

    expect(result.transformedArea).toBeCloseTo(
      result.baseArea * Math.abs(result.determinant),
      8,
    );
  });

  it("handles the neutral emotion vector", () => {
    const result = calculateLantern([0, 0, 0, 0]);

    expect(result.color.isNeutral).toBe(true);

    expect(Number.isFinite(result.determinant)).toBe(true);

    expect(Number.isFinite(result.transformedArea)).toBe(true);
  });

  it("produces deterministic lanterns", () => {
    const first = calculateLantern(emotions);
    const second = calculateLantern(emotions);

    expect(first).toEqual(second);
  });

  it("does not mutate the original emotion vector", () => {
    const original: EmotionVector = [...emotions];

    calculateLantern(emotions);

    expect(emotions).toEqual(original);
  });
});
