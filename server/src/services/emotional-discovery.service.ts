import {
  cosineSimilarity,
  isEmotionVector,
  type EmotionVector,
} from "@afterhours/matrix";

import type { DiscoveryCandidate } from "../repositories/lantern.repository.js";

const DISCOVERY_RESULT_LIMIT = 6;
const MIN_SIMILARITY = 0.5;

export interface DiscoveryInput {
  emotions: EmotionVector;
  excludeId: number | null;
}

export interface DiscoveryMatch extends DiscoveryCandidate {
  similarity: number;
}

export function parseDiscoveryInput(body: unknown): DiscoveryInput | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }

  const input = body as Record<string, unknown>;

  if (!isEmotionVector(input.emotions)) {
    return null;
  }

  let excludeId: number | null = null;

  if (input.excludeId !== undefined && input.excludeId !== null) {
    if (
      typeof input.excludeId !== "number" ||
      !Number.isSafeInteger(input.excludeId) ||
      input.excludeId < 1 ||
      input.excludeId > 4294967295
    ) {
      return null;
    }

    excludeId = input.excludeId;
  }

  return {
    emotions: input.emotions,
    excludeId,
  };
}

export function isZeroVector(emotions: EmotionVector): boolean {
  return emotions.every((value) => value === 0);
}

export function getSimilarityScore(
  reference: EmotionVector,
  target: EmotionVector,
): number {
  const result: unknown = cosineSimilarity(reference, target);

  // Supports the existing Matrix Engine
  // whether it returns a number or a result object.
  let score: unknown = result;

  if (typeof result === "object" && result !== null) {
    if ("similarity" in result) {
      score = result.similarity;
    } else if ("score" in result) {
      score = result.score;
    }
  }

  if (typeof score !== "number" || !Number.isFinite(score)) {
    throw new Error("Invalid cosine similarity result.");
  }

  return Math.max(0, Math.min(1, score));
}

export function rankDiscoveryCandidates(
  reference: EmotionVector,
  candidates: DiscoveryCandidate[],
): DiscoveryMatch[] {
  if (isZeroVector(reference)) return [];

  return candidates
    .filter(
      (candidate) =>
        isEmotionVector(candidate.emotions) &&
        !isZeroVector(candidate.emotions),
    )
    .map((candidate) => ({
      ...candidate,
      similarity: getSimilarityScore(reference, candidate.emotions),
    }))
    .filter((candidate) => candidate.similarity >= MIN_SIMILARITY)
    .sort((a, b) => b.similarity - a.similarity || b.id - a.id)
    .slice(0, DISCOVERY_RESULT_LIMIT);
}
