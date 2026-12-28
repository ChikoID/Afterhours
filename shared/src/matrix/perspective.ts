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

export interface PerspectiveCandidate {
  id: number;
  perspective: PerspectiveVector;
}

export interface RankedPerspectiveCandidate<T extends PerspectiveCandidate> {
  post: T;
  similarity: number;
}

export interface PerspectiveMatrixLensResult {
  referenceMagnitude: number;
  candidateMagnitude: number;

  inputMatrix: number[][];
  normalizedMatrix: number[][];
  transposedMatrix: number[][];

  similarityMatrix: number[][];

  similarity: number;
}

/**
 * Mengurutkan kandidat menggunakan perkalian matriks:
 *
 * S = q̂ᵀ × U
 *
 * q̂ᵀ = normalized reference vector (1 × 4)
 * U = normalized candidate matrix (4 × n)
 * S = similarity matrix (1 × n)
 */
export function rankPerspectiveCandidates<T extends PerspectiveCandidate>(
  reference: PerspectiveVector,
  candidates: readonly T[],
): RankedPerspectiveCandidate<T>[] {
  if (!isPerspectiveVector(reference)) {
    throw new Error("Vektor perspektif referensi tidak valid");
  }

  if (candidates.length === 0) {
    return [];
  }

  const referenceMatrix = [normalizePerspectiveVector(reference)];

  const candidateMatrix = createNormalizedPerspectiveMatrix(
    candidates.map((candidate) => candidate.perspective),
  );

  const result = multiplyMatrices(referenceMatrix, candidateMatrix);

  const similarities = result[0];

  return candidates
    .map((post, index) => ({
      post,

      similarity: Math.max(0, Math.min(1, similarities[index])),
    }))
    .sort(
      (first, second) =>
        second.similarity - first.similarity || second.post.id - first.post.id,
    );
}

/**
 * Menyediakan seluruh tahapan perhitungan untuk Matrix Lens.
 */
export function createPerspectiveMatrixLens(
  reference: PerspectiveVector,
  candidate: PerspectiveVector,
): PerspectiveMatrixLensResult {
  const vectors = [reference, candidate];

  const inputMatrix = createPerspectiveMatrix(vectors);

  const normalizedMatrix = createNormalizedPerspectiveMatrix(vectors);

  const transposedMatrix = transposeMatrix(normalizedMatrix);

  const similarityMatrix = multiplyMatrices(transposedMatrix, normalizedMatrix);

  const similarity = Math.max(0, Math.min(1, similarityMatrix[0][1]));

  return {
    referenceMagnitude: getPerspectiveMagnitude(reference),

    candidateMagnitude: getPerspectiveMagnitude(candidate),

    inputMatrix,
    normalizedMatrix,
    transposedMatrix,
    similarityMatrix,
    similarity,
  };
}
