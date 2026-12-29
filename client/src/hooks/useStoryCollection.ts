import { feedbackKey } from "@/i18n/errors";
import { useCallback, useEffect, useState } from "react";
import { storySessionService } from "@/services/story-session.service";
import { useStoryRealtime } from "@/contexts/story-realtime-context";
import type { StoryCollectionResponse } from "@/types/story-collection";

interface CollectionResult {
  beforeId: number | null;
  revision: number;
  data: StoryCollectionResponse | null;
  error: string;
}

export function useStoryCollection() {
  const { subscribe, connected } = useStoryRealtime();
  const [beforeId, setBeforeId] = useState<number | null>(null);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<CollectionResult | null>(null);
  const refresh = useCallback(() => {
    setRevision((previous) => previous + 1);
  }, []);

  useEffect(() => {
    return subscribe(refresh);
  }, [subscribe, refresh]);

  useEffect(() => {
    let active = true;

    storySessionService
      .getCollection(beforeId ?? undefined)
      .then((data) => {
        if (!active) return;

        setResult({
          beforeId,
          revision,
          data,
          error: "",
        });
      })
      .catch((error) => {
        if (!active) return;

        setResult({
          beforeId,
          revision,
          data: null,

          error:
            error instanceof Error
              ? feedbackKey(error)
              : "Unable to load story collection.",
        });
      });

    return () => {
      active = false;
    };
  }, [beforeId, revision]);

  const current = result?.beforeId === beforeId ? result : null;
  const data = current?.data ?? null;
  const loading = current === null;
  const refreshing = Boolean(current) && current?.revision !== revision;

  function loadOlder() {
    if (loading || refreshing || data?.nextCursor == null) {
      return;
    }

    setBeforeId(data.nextCursor);
  }

  function backToLatest() {
    if (beforeId === null) {
      refresh();
      return;
    }

    setBeforeId(null);
  }

  return {
    activeJourneys: data?.activeJourneys ?? [],

    completedJourneys: data?.completedJourneys ?? [],

    loading,
    refreshing,
    realtime: connected,
    error: current?.error ?? "",

    hasOlder: data?.nextCursor != null,

    isLatestPage: beforeId === null,

    loadOlder,
    backToLatest,
    refresh,
  };
}
