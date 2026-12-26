import type {
  Vector,
  SimilarityResult,
  EmotionCandidate,
  RankedEmotionCandidate,
} from "../types/similarity.js";

import type { EmotionVector } from "../types/emotion.js";
import { isEmotionVector } from "./emotion.js";

/**
 * Memvalidasi vektor numerik.
 */
function validateVector(vector: Vector): void {
  if (!Array.isArray(vector) || vector.length === 0) {
    throw new Error("Vektor tidak boleh kosong");
  }

  for (const value of vector) {
    if (!Number.isFinite(value)) {
      throw new Error("Elemen vektor harus berupa angka finite");
    }
  }
}

/**
 * Perkalian titik dua vektor.
 */
export function dotProduct(a: Vector, b: Vector): number {
  validateVector(a);
  validateVector(b);

  if (a.length !== b.length) {
    throw new Error("Dimensi kedua vektor harus sama");
  }

  return a.reduce((total, value, index) => total + value * b[index], 0);
}

/**
 * Magnitudo atau norma Euclidean vektor.
 */
export function vectorMagnitude(vector: Vector): number {
  validateVector(vector);
  return Math.hypot(...vector);
}

/**
 * Menghitung seluruh komponen
 * cosine similarity.
 */
export function calculateVectorSimilarity(
  a: Vector,
  b: Vector,
): SimilarityResult {
  const dot = dotProduct(a, b);

  const magnitudeA = vectorMagnitude(a);
  const magnitudeB = vectorMagnitude(b);

  if (magnitudeA === 0 || magnitudeB === 0) {
    return {
      dotProduct: dot,
      magnitudeA,
      magnitudeB,
      similarity: null,
    };
  }

  const normalizedA = a.map((value) => value / magnitudeA);
  const normalizedB = b.map((value) => value / magnitudeB);
  const cosine = dotProduct(normalizedA, normalizedB);
  const similarity = Math.max(-1, Math.min(1, cosine));

  return {
    dotProduct: dot,
    magnitudeA,
    magnitudeB,
    similarity,
  };
}

/**
 * Mengembalikan nilai cosine similarity saja.
 */
export function cosineSimilarity(a: Vector, b: Vector): number | null {
  return calculateVectorSimilarity(a, b).similarity;
}

/**
 * Mengurutkan cerita berdasarkan
 * kesamaan vektor emosi.
 */
export function rankEmotionCandidates<T extends EmotionCandidate>(
  reference: EmotionVector,
  candidates: readonly T[],
): RankedEmotionCandidate<T>[] {
  if (!isEmotionVector(reference)) {
    throw new Error("Vektor emosi referensi tidak valid");
  }

  const results: RankedEmotionCandidate<T>[] = [];

  for (const candidate of candidates) {
    if (!isEmotionVector(candidate.emotion)) {
      throw new Error("Vektor emosi kandidat tidak valid");
    }

    const similarity = cosineSimilarity(reference, candidate.emotion);

    if (similarity === null) {
      continue;
    }

    results.push({
      story: candidate,
      similarity,
    });
  }

  return results.sort(
    (a, b) => b.similarity - a.similarity || b.story.id - a.story.id,
  );
}
