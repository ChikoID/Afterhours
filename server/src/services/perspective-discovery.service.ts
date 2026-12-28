import {
  isPerspectiveVector,
  rankPerspectiveCandidates,
  type PerspectiveVector,
  type PerspectiveCandidate,
} from "@afterhours/matrix";

const MAX_UNSIGNED_INT = 4_294_967_295;

export const PERSPECTIVE_RESULT_LIMIT = 6;

export const MIN_PERSPECTIVE_SIMILARITY = 0.7;

export interface PerspectiveDiscoveryInput {
  perspective: PerspectiveVector;

  topicId: number | null;
}

/**
 * Memvalidasi request Perspective Discovery.
 */
export function parsePerspectiveDiscoveryInput(
  input: unknown,
): PerspectiveDiscoveryInput | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return null;
  }

  const body = input as Record<string, unknown>;

  if (!isPerspectiveVector(body.perspective)) {
    return null;
  }

  let topicId: number | null = null;

  if (body.topicId !== undefined && body.topicId !== null) {
    if (
      typeof body.topicId !== "number" ||
      !Number.isSafeInteger(body.topicId) ||
      body.topicId <= 0 ||
      body.topicId > MAX_UNSIGNED_INT
    ) {
      return null;
    }

    topicId = body.topicId;
  }

  return {
    perspective: body.perspective,
    topicId,
  };
}

/**
 * Menghasilkan daftar posting dengan perspektif serupa.
 */
export function discoverPerspectives<T extends PerspectiveCandidate>(
  reference: PerspectiveVector,
  candidates: readonly T[],
) {
  const ranked = rankPerspectiveCandidates(reference, candidates);

  const matches = ranked.filter(
    (item) => item.similarity >= MIN_PERSPECTIVE_SIMILARITY,
  );

  return {
    reference,

    candidateCount: candidates.length,

    matchCount: matches.length,

    minimumSimilarity: MIN_PERSPECTIVE_SIMILARITY,

    items: matches.slice(0, PERSPECTIVE_RESULT_LIMIT),
  };
}
