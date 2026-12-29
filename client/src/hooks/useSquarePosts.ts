import { feedbackKey } from "@/i18n/errors";
import { useEffect, useState } from "react";
import { squareService } from "@/services/square.service";
import type { SquarePostResponse } from "@/types/square";
import { useSquareRealtime } from "@/hooks/useSquareRealtime";

interface PostResult {
  queryKey: string;

  data: SquarePostResponse | null;

  error: string | null;
}

export function useSquarePosts(topicId: number | null) {
  const { postsRevision } = useSquareRealtime();
  const [beforeId, setBeforeId] = useState<number | null>(null);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<PostResult | null>(null);
  const queryKey = `${topicId ?? "all"}:${beforeId ?? "latest"}`;

  useEffect(() => {
    let active = true;

    squareService
      .getPosts({
        topicId: topicId ?? undefined,
        beforeId: beforeId ?? undefined,
      })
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
              : "Unable to load discussions.",
        });
      });

    return () => {
      active = false;
    };
  }, [topicId, beforeId, queryKey, revision, postsRevision]);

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
    if (beforeId === null) {
      reload();
      return;
    }

    setBeforeId(null);
  }

  return {
    posts: data?.posts ?? [],

    loading: current === null,

    error: current?.error ?? null,

    hasOlder: data?.nextCursor != null,

    isLatestPage: beforeId === null,

    reload,
    loadOlder,
    backToLatest,
  };
}
