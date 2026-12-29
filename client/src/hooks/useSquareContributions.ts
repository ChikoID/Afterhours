import { feedbackKey } from "@/i18n/errors";
import { useEffect, useState } from "react";
import { squareService } from "@/services/square.service";
import { useSquareRealtime } from "@/hooks/useSquareRealtime";
import type {
  SquareContributionKind,
  SquareContributionsResponse,
} from "@/types/square";

interface ContributionResult {
  queryKey: string;

  data: SquareContributionsResponse | null;

  error: string | null;
}

export function useSquareContributions(kind: SquareContributionKind) {
  const { postsRevision, repliesRevision } = useSquareRealtime();
  const [beforeId, setBeforeId] = useState<number | null>(null);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<ContributionResult | null>(null);
  const queryKey = `${kind}:${beforeId ?? "latest"}`;
  const realtimeRevision = kind === "posts" ? postsRevision : repliesRevision;

  useEffect(() => {
    let active = true;

    squareService
      .getContributions(kind, beforeId ?? undefined)
      .then((data) => {
        if (!active) return;

        setResult({
          queryKey,
          data,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (!active) return;

        setResult({
          queryKey,

          data: null,

          error:
            error instanceof Error
              ? feedbackKey(error)
              : "Unable to load contributions.",
        });
      });

    return () => {
      active = false;
    };
  }, [kind, beforeId, queryKey, revision, realtimeRevision]);

  const current = result?.queryKey === queryKey ? result : null;
  const data = current?.data ?? null;

  function reload() {
    setRevision((previous) => previous + 1);
  }

  function loadOlder() {
    if (data?.nextCursor == null) {
      return;
    }

    setBeforeId(data.nextCursor);
  }

  function backToLatest() {
    setBeforeId(null);

    reload();
  }

  return {
    items: data?.items ?? [],

    loading: current === null,

    error: current?.error ?? null,

    hasOlder: data?.nextCursor != null,

    isLatestPage: beforeId === null,

    reload,

    loadOlder,

    backToLatest,
  };
}
