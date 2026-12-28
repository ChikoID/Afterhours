import { describe, expect, it } from "vitest";

import type {
  PerspectiveCandidate,
  PerspectiveVector,
} from "@afterhours/matrix";

import {
  parsePerspectiveDiscoveryInput,
  discoverPerspectives,
} from "../src/services/perspective-discovery.service.js";

describe("Perspective discovery validation", () => {
  it("accepts a valid request", () => {
    expect(
      parsePerspectiveDiscoveryInput({
        perspective: [0.6, 0.8, 0, 0],
        topicId: 1,
      }),
    ).toEqual({
      perspective: [0.6, 0.8, 0, 0],
      topicId: 1,
    });
  });

  it("accepts an omitted topic", () => {
    expect(
      parsePerspectiveDiscoveryInput({
        perspective: [1, 0, 0, 0],
      }),
    ).toEqual({
      perspective: [1, 0, 0, 0],
      topicId: null,
    });
  });

  it("rejects zero and invalid vectors", () => {
    const invalid = [
      [],
      [0, 0, 0, 0],
      [1, 0],
      [1.5, 0, 0, 0],
      ["1", 0, 0, 0],
      [NaN, 0, 0, 0],
    ];

    for (const perspective of invalid) {
      expect(
        parsePerspectiveDiscoveryInput({
          perspective,
        }),
      ).toBeNull();
    }
  });

  it.each([-1, 0, 1.5, "1", 4_294_967_296])(
    "rejects invalid topic IDs: %s",
    (topicId) => {
      expect(
        parsePerspectiveDiscoveryInput({
          perspective: [1, 0, 0, 0],
          topicId,
        }),
      ).toBeNull();
    },
  );

  it("ignores a client-provided user ID", () => {
    expect(
      parsePerspectiveDiscoveryInput({
        perspective: [1, 0, 0, 0],
        userId: 999,
      }),
    ).toEqual({
      perspective: [1, 0, 0, 0],
      topicId: null,
    });
  });
});

describe("Perspective discovery results", () => {
  const reference: PerspectiveVector = [1, 0, 0, 0];

  it("excludes results below the minimum similarity", () => {
    const candidates: PerspectiveCandidate[] = [
      {
        id: 1,
        perspective: [1, 0, 0, 0],
      },
      {
        id: 2,
        perspective: [0.6, 0.8, 0, 0],
      },
    ];

    const result = discoverPerspectives(reference, candidates);

    expect(result.candidateCount).toBe(2);

    expect(result.matchCount).toBe(1);

    expect(result.items).toHaveLength(1);

    expect(result.items[0].post.id).toBe(1);
  });

  it("limits discovery results to six", () => {
    const candidates: PerspectiveCandidate[] = Array.from(
      { length: 10 },
      (_, index) => ({
        id: index + 1,

        perspective: [1, 0, 0, 0],
      }),
    );

    const result = discoverPerspectives(reference, candidates);

    expect(result.candidateCount).toBe(10);

    expect(result.matchCount).toBe(10);

    expect(result.items).toHaveLength(6);
  });

  it("handles empty candidate collections", () => {
    const result = discoverPerspectives(reference, []);

    expect(result.candidateCount).toBe(0);

    expect(result.matchCount).toBe(0);

    expect(result.items).toEqual([]);
  });
});
