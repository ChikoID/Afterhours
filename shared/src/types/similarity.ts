import type { EmotionVector } from "./emotion.js";

export type Vector = readonly number[];

export type SimilarityResult = {
  dotProduct: number;
  magnitudeA: number;
  magnitudeB: number;
  similarity: number | null;
};

export type EmotionCandidate = {
  id: number;
  emotion: EmotionVector;
};

export type RankedEmotionCandidate<T extends EmotionCandidate> = {
  story: T;
  similarity: number;
};

export type DiscoveryStory = {
  id: number;
  title: string | null;
  preview: string;
  similarity: number;
};

export type DiscoveryResult = {
  candidateCount: number;
  items: DiscoveryStory[];
  reason: "ZERO_VECTOR" | "NO_CANDIDATES" | "NO_COMPARABLE_STORIES" | null;
};
