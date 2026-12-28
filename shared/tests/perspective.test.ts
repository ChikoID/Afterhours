import { describe, expect, it } from "vitest";

import {
  isPerspectiveVector,
  getPerspectiveMagnitude,
  normalizePerspectiveVector,
  createPerspectiveMatrix,
  createNormalizedPerspectiveMatrix,
  createPerspectiveSimilarityMatrix,
  calculatePerspectiveSimilarity,
} from "../src/index.js";

describe("Perspective Matrix Engine", () => {
  it("accepts a valid perspective vector", () => {
    expect(isPerspectiveVector([0.8, 0.6, 0.4, 0.2])).toBe(true);
  });

  it("rejects invalid perspective vectors", () => {
    const invalid = [
      [],
      [1, 0],
      [0, 0, 0, 0],
      [1.1, 0, 0, 0],
      [-0.5, 1, 0, 0],
      ["1", 0, 0, 0],
      [NaN, 1, 0, 0],
      [Infinity, 1, 0, 0],
    ];

    for (const vector of invalid) {
      expect(isPerspectiveVector(vector)).toBe(false);
    }
  });

  it("calculates magnitude", () => {
    expect(getPerspectiveMagnitude([0.6, 0.8, 0, 0])).toBeCloseTo(1);
  });

  it("normalizes a perspective vector", () => {
    expect(normalizePerspectiveVector([1, 1, 1, 1])).toEqual([
      0.5, 0.5, 0.5, 0.5,
    ]);
  });

  it("creates a matrix using vectors as columns", () => {
    expect(
      createPerspectiveMatrix([
        [1, 0, 0, 0],
        [0, 1, 0, 0],
      ]),
    ).toEqual([
      [1, 0],
      [0, 1],
      [0, 0],
      [0, 0],
    ]);
  });

  it("creates a normalized perspective matrix", () => {
    expect(
      createNormalizedPerspectiveMatrix([
        [1, 1, 1, 1],
        [1, 0, 0, 0],
      ]),
    ).toEqual([
      [0.5, 1],
      [0.5, 0],
      [0.5, 0],
      [0.5, 0],
    ]);
  });

  it("calculates cosine similarity", () => {
    expect(
      calculatePerspectiveSimilarity([0.6, 0.8, 0, 0], [1, 0, 0, 0]),
    ).toBeCloseTo(0.6);
  });

  it("creates a symmetric Gram matrix", () => {
    const result = createPerspectiveSimilarityMatrix([
      [0.6, 0.8, 0, 0],
      [1, 0, 0, 0],
    ]);

    expect(result[0][0]).toBeCloseTo(1);
    expect(result[0][1]).toBeCloseTo(0.6);
    expect(result[1][0]).toBeCloseTo(0.6);
    expect(result[1][1]).toBeCloseTo(1);
  });

  it("returns zero similarity for orthogonal vectors", () => {
    expect(
      calculatePerspectiveSimilarity([1, 0, 0, 0], [0, 1, 0, 0]),
    ).toBeCloseTo(0);
  });

  it("rejects empty matrices and zero vectors", () => {
    expect(() => {
      createPerspectiveMatrix([]);
    }).toThrow();

    expect(() => {
      normalizePerspectiveVector([0, 0, 0, 0]);
    }).toThrow();
  });
});
