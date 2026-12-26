import { useEffect, useState } from "react";

import type { EmotionVector } from "@afterhours/matrix";

import { lanternService } from "@/services/lantern.service";

import type {
  DiscoveryMatch,
  EmotionalDiscoveryInput,
} from "@/types/lantern-lake";

export function useEmotionalDiscovery(
  refreshKey: number,
  initialEmotions: EmotionVector = [0, 0, 0, 0],
  excludeId: number | null = null,
) {
  const [emotions, setEmotions] = useState<EmotionVector>(initialEmotions);
  const [query, setQuery] = useState<EmotionalDiscoveryInput | null>(null);
  const [matches, setMatches] = useState<DiscoveryMatch[]>([]);
  const [loadResult, setLoadResult] = useState<{
    query: EmotionalDiscoveryInput;
    refreshKey: number;
    error: string | null;
  } | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [resultRevision, setResultRevision] = useState<number | null>(null);

  const isCurrentLoad =
    query !== null &&
    loadResult?.query === query &&
    loadResult.refreshKey === refreshKey;
  const loading = query !== null && !isCurrentLoad;
  const error = isCurrentLoad ? (loadResult.error ?? "") : "";
  const canDiscover = !loading && emotions.some((value) => value > 0);

  useEffect(() => {
    if (!query) return;

    const currentQuery = query;
    let active = true;

    async function discover() {
      try {
        const result = await lanternService.discover(currentQuery);

        if (!active) return;

        setMatches(result.matches);
        setResultRevision(refreshKey);
        setLoadResult({ query: currentQuery, refreshKey, error: null });

        setSelectedId((previous) =>
          result.matches.some((match) => match.id === previous)
            ? previous
            : null,
        );
      } catch (error) {
        if (!active) return;

        setMatches([]);
        setSelectedId(null);

        setLoadResult({
          query: currentQuery,
          refreshKey,
          error:
            error instanceof Error
              ? error.message
              : "Unable to find similar lanterns.",
        });
      }
    }

    void discover();

    return () => {
      active = false;
    };
  }, [query, refreshKey]);

  function search() {
    if (!canDiscover) return;

    setMatches([]);
    setSelectedId(null);
    setResultRevision(null);

    setQuery({
      emotions: [...emotions] as EmotionVector,
      excludeId,
    });
  }

  function reset() {
    setQuery(null);
    setMatches([]);
    setSelectedId(null);
    setResultRevision(null);
    setEmotions([0, 0, 0, 0]);
  }

  // Invalidate results after a realtime refresh.
  const currentMatches = resultRevision === refreshKey ? matches : [];

  const selectedStory =
    matches.find((story) => story.id === selectedId) ?? null;

  return {
    emotions,
    setEmotions,
    canDiscover,
    search,
    reset,

    matches: currentMatches,
    reference: query?.emotions ?? null,
    searched: query !== null,

    loading:
      loading || (query !== null && !error && resultRevision !== refreshKey),

    error,

    selectedStory,
    openStory: (story: DiscoveryMatch) => setSelectedId(story.id),
    closeStory: () => setSelectedId(null),
  };
}
