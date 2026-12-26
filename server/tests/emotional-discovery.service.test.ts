import { describe, expect, it } from "vitest";

import type { EmotionVector } from "@afterhours/matrix";

import {
  parseDiscoveryInput,
  getSimilarityScore,
  isZeroVector,
  rankDiscoveryCandidates,
} from "../src/services/emotional-discovery.service.js";

describe("Emotional Discovery", () => {
  it("accepts valid emotion vectors", () => {
    expect(
      parseDiscoveryInput({
        emotions: [0.8, 0.6, 0.2, 0.1],
      }),
    ).not.toBeNull();
  });

  it("rejects invalid vector dimensions", () => {
    expect(
      parseDiscoveryInput({
        emotions: [0.8, 0.6],
      }),
    ).toBeNull();
  });

  it("rejects emotions outside the valid range", () => {
    expect(
      parseDiscoveryInput({
        emotions: [1.5, 0.6, 0.2, 0.1],
      }),
    ).toBeNull();
  });

  it("detects zero vectors", () => {
    expect(isZeroVector([0, 0, 0, 0])).toBe(true);
  });

  it("returns similarity 1 for identical vectors", () => {
    expect(
      getSimilarityScore([0.8, 0.6, 0.2, 0.1], [0.8, 0.6, 0.2, 0.1]),
    ).toBeCloseTo(1);
  });

  it("calculates cosine similarity correctly", () => {
    expect(getSimilarityScore([0.8, 0.6, 0, 0], [0.6, 0.8, 0, 0])).toBeCloseTo(
      0.96,
    );
  });

  it("returns zero for orthogonal vectors", () => {
    expect(getSimilarityScore([1, 0, 0, 0], [0, 1, 0, 0])).toBeCloseTo(0);
  });

  it("ranks similar stories and excludes zero vectors", () => {
    const reference: EmotionVector = [1, 0, 0, 0];

    const result = rankDiscoveryCandidates(reference, [
      {
        id: 1,
        title: "Moderately similar",
        content: "Example story",
        emotions: [0.5, 0.5, 0, 0],
      },
      {
        id: 2,
        title: "Most similar",
        content: "Example story",
        emotions: [1, 0, 0, 0],
      },
      {
        id: 3,
        title: "Different",
        content: "Example story",
        emotions: [0, 1, 0, 0],
      },
      {
        id: 4,
        title: "Neutral",
        content: "Example story",
        emotions: [0, 0, 0, 0],
      },
    ]);

    expect(result.map((story) => story.id)).toEqual([2, 1]);
  });
});
