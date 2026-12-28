import type { Matrix } from "../types/matrix.js";

import { multiplyMatrices, transposeMatrix } from "./operations.js";

import { vectorMagnitude, cosineSimilarity } from "./similarity.js";

export type PerspectiveVector = [number, number, number, number];

export const PERSPECTIVE_DIMENSIONS = [
  "Empathy",
  "Logic",
  "Reflection",
  "Action",
] as const;

/**
 * Memvalidasi vektor perspektif berdimensi empat.
 * Vektor nol tidak dapat digunakan dalam cosine similarity.
 */
export function isPerspectiveVector(
  value: unknown,
): value is PerspectiveVector {
  return (
    Array.isArray(value) &&
    value.length === 4 &&
    [0, 1, 2, 3].every((index) => {
      const element = value[index];

      return (
        typeof element === "number" &&
        Number.isFinite(element) &&
        element >= 0 &&
        element <= 1
      );
    }) &&
    value.some((element) => element > 0)
  );
}

/**
 * Menghitung norma Euclidean.
 */
export function getPerspectiveMagnitude(vector: PerspectiveVector): number {
  if (!isPerspectiveVector(vector)) {
    throw new Error("Vektor perspektif tidak valid");
  }

  return vectorMagnitude(vector);
}

/**
 * Mengubah vektor menjadi unit vector.
 */
export function normalizePerspectiveVector(
  vector: PerspectiveVector,
): PerspectiveVector {
  const magnitude = getPerspectiveMagnitude(vector);

  return [
    vector[0] / magnitude,
    vector[1] / magnitude,
    vector[2] / magnitude,
    vector[3] / magnitude,
  ];
}

/**
 * Menyusun n vektor sebagai kolom matriks 4 x n.
 */
export function createPerspectiveMatrix(
  vectors: readonly PerspectiveVector[],
): number[][] {
  if (vectors.length === 0) {
    throw new Error("Minimal satu vektor diperlukan");
  }

  for (const vector of vectors) {
    if (!isPerspectiveVector(vector)) {
      throw new Error("Vektor perspektif tidak valid");
    }
  }

  return transposeMatrix(vectors);
}

/**
 * Menyusun normalized perspective matrix.
 */
export function createNormalizedPerspectiveMatrix(
  vectors: readonly PerspectiveVector[],
): number[][] {
  const normalized = vectors.map(normalizePerspectiveVector);

  return createPerspectiveMatrix(normalized);
}

/**
 * Menghitung Gram Matrix:
 * G = U^T × U
 */
export function createPerspectiveSimilarityMatrix(
  vectors: readonly PerspectiveVector[],
): number[][] {
  const normalized: Matrix = createNormalizedPerspectiveMatrix(vectors);

  const transposed = transposeMatrix(normalized);

  return multiplyMatrices(transposed, normalized);
}

/**
 * Menghitung cosine similarity dua perspektif.
 */
export function calculatePerspectiveSimilarity(
  first: PerspectiveVector,
  second: PerspectiveVector,
): number {
  if (!isPerspectiveVector(first) || !isPerspectiveVector(second)) {
    throw new Error("Vektor perspektif tidak valid");
  }

  const similarity = cosineSimilarity(first, second);

  if (similarity === null) {
    throw new Error("Cosine similarity tidak terdefinisi");
  }

  return similarity;
}
