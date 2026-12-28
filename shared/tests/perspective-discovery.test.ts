import { describe, expect, it } from "vitest";

import {
  rankPerspectiveCandidates,
  createPerspectiveMatrixLens,
  type PerspectiveVector,
  type PerspectiveCandidate,
} from "../src/index.js";

describe("Perspective Discovery Engine", () => {
  const reference: PerspectiveVector = [0.6, 0.8, 0, 0];

  const candidates: PerspectiveCandidate[] = [
    {
      id: 1,
      perspective: [1, 0, 0, 0],
    },
    {
      id: 2,
      perspective: [0.8, 0.6, 0, 0],
    },
    {
      id: 3,
      perspective: [0, 0, 1, 0],
    },
  ];

  it("ranks candidates by cosine similarity", () => {
    const result = rankPerspectiveCandidates(reference, candidates);

    expect(result.map((item) => item.post.id)).toEqual([2, 1, 3]);

    expect(result[0].similarity).toBeCloseTo(0.96);

    expect(result[1].similarity).toBeCloseTo(0.6);

    expect(result[2].similarity).toBeCloseTo(0);
  });

  it("returns empty results when no candidates exist", () => {
    expect(rankPerspectiveCandidates(reference, [])).toEqual([]);
  });

  it("returns full similarity for proportional vectors", () => {
    const result = rankPerspectiveCandidates(reference, [
      {
        id: 1,
        perspective: [0.3, 0.4, 0, 0],
      },
    ]);

    expect(result[0].similarity).toBeCloseTo(1);
  });

  it("uses descending IDs as a deterministic tie breaker", () => {
    const result = rankPerspectiveCandidates(reference, [
      {
        id: 1,
        perspective: reference,
      },
      {
        id: 2,
        perspective: reference,
      },
    ]);

    expect(result.map((item) => item.post.id)).toEqual([2, 1]);
  });

  it("rejects a zero reference vector", () => {
    expect(() => {
      rankPerspectiveCandidates([0, 0, 0, 0], candidates);
    }).toThrow();
  });
});

describe("Perspective Matrix Lens", () => {
  it("creates all intermediate matrices", () => {
    const result = createPerspectiveMatrixLens(
      [0.6, 0.8, 0, 0],
      [0.8, 0.6, 0, 0],
    );

    expect(result.inputMatrix).toEqual([
      [0.6, 0.8],
      [0.8, 0.6],
      [0, 0],
      [0, 0],
    ]);

    expect(result.normalizedMatrix).toHaveLength(4);

    expect(result.transposedMatrix).toHaveLength(2);

    expect(result.transposedMatrix[0]).toHaveLength(4);

    expect(result.similarityMatrix).toHaveLength(2);

    expect(result.similarityMatrix[0][0]).toBeCloseTo(1);

    expect(result.similarityMatrix[0][1]).toBeCloseTo(0.96);

    expect(result.similarityMatrix[1][0]).toBeCloseTo(0.96);

    expect(result.similarityMatrix[1][1]).toBeCloseTo(1);

    expect(result.similarity).toBeCloseTo(0.96);
  });

  it("produces the same score as discovery ranking", () => {
    const reference: PerspectiveVector = [0.8, 0.5, 0.4, 0.2];

    const candidate: PerspectiveVector = [0.7, 0.6, 0.3, 0.2];

    const ranked = rankPerspectiveCandidates(reference, [
      {
        id: 1,
        perspective: candidate,
      },
    ]);

    const lens = createPerspectiveMatrixLens(reference, candidate);

    expect(lens.similarity).toBeCloseTo(ranked[0].similarity);
  });
});
