import { feedbackKey } from "@/i18n/errors";
import { useEffect, useState } from "react";
import { squareService } from "@/services/square.service";
import type { SquareRepliesResponse } from "@/types/square";
import { useSquareRealtime } from "@/hooks/useSquareRealtime";

interface ReplyResult {
  queryKey: string;

  data: SquareRepliesResponse | null;

  error: string | null;
}

export function useSquareReplies(postId: number) {
  const { repliesRevision } = useSquareRealtime();
  const [beforeId, setBeforeId] = useState<number | null>(null);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<ReplyResult | null>(null);
  const queryKey = `${postId}:${beforeId ?? "latest"}`;

  useEffect(() => {
    let active = true;

    squareService
      .getReplies(postId, beforeId ?? undefined)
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
              : "Unable to load discussion replies.",
        });
      });

    return () => {
      active = false;
    };
  }, [postId, beforeId, queryKey, revision, repliesRevision]);

  const current = result?.queryKey === queryKey ? result : null;
  const data = current?.data ?? null;

  function reload() {
    setRevision((previous) => previous + 1);
  }

  function loadOlder() {
    if (data?.nextCursor == null) return;

    setBeforeId(data.nextCursor);
  }

  function backToLatest() {
    setBeforeId(null);

    reload();
  }

  return {
    replies: data?.replies ?? [],

    loading: current === null,

    error: current?.error ?? null,

    hasOlder: data?.nextCursor != null,

    isLatestPage: beforeId === null,

    reload,
    loadOlder,
    backToLatest,
  };
}
