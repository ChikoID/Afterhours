import { rankEmotionCandidates } from "@afterhours/matrix";
import type { EmotionVector, DiscoveryResult } from "@afterhours/matrix";
import { getPublicStoryCandidates } from "../repositories/discovery.repository.js";

export async function discoverStories(
  reference: EmotionVector,
): Promise<DiscoveryResult> {
  if (reference.every((value) => value === 0)) {
    return {
      candidateCount: 0,
      items: [],
      reason: "ZERO_VECTOR",
    };
  }

  const candidates = await getPublicStoryCandidates();

  if (candidates.length === 0) {
    return {
      candidateCount: 0,
      items: [],
      reason: "NO_CANDIDATES",
    };
  }

  const ranked = rankEmotionCandidates(reference, candidates);

  const items = ranked.slice(0, 10).map(({ story, similarity }) => ({
    id: story.id,
    title: story.title,
    preview: story.preview,
    similarity,
  }));

  return {
    candidateCount: candidates.length,
    items,
    reason: items.length === 0 ? "NO_COMPARABLE_STORIES" : null,
  };
}
