import { feedbackKey } from "@/i18n/errors";
import { useEffect, useState } from "react";
import type { CollectionPage } from "@/types/interaction";

export function useCollectionPage<T>(
  fetchPage: (cursor: number | null) => Promise<CollectionPage<T>>,
  revision: number,
) {
  const [history, setHistory] = useState<(number | null)[]>([null]);
  const cursor = history[history.length - 1];
  const [data, setData] = useState<CollectionPage<T>>({
    items: [],
    nextCursor: null,
  });
  const [loadResult, setLoadResult] = useState<{
    cursor: number | null;
    revision: number;
    fetchPage: typeof fetchPage;
    error: string | null;
  } | null>(null);
  const isCurrentLoad =
    loadResult?.cursor === cursor &&
    loadResult.revision === revision &&
    loadResult.fetchPage === fetchPage;
  const loading = !isCurrentLoad;
  const error = isCurrentLoad ? (loadResult.error ?? "") : "";

  useEffect(() => {
    let active = true;

    fetchPage(cursor)
      .then((result) => {
        if (!active) return;

        setData(result);
        setLoadResult({ cursor, revision, fetchPage, error: null });
      })
      .catch((error) => {
        if (!active) return;

        setData({
          items: [],
          nextCursor: null,
        });

        setLoadResult({
          cursor,
          revision,
          fetchPage,
          error:
            error instanceof Error
              ? feedbackKey(error)
              : "Unable to load collection.",
        });
      });

    return () => {
      active = false;
    };
  }, [cursor, revision, fetchPage]);

  function next() {
    if (loading || data.nextCursor === null) {
      return;
    }

    setHistory((previous) => [...previous, data.nextCursor]);
  }

  function previous() {
    if (loading || history.length <= 1) {
      return;
    }

    setHistory((previous) => previous.slice(0, -1));
  }

  return {
    items: data.items,
    loading,
    error,
    currentPage: history.length,
    hasNext: !loading && data.nextCursor !== null,
    hasPrevious: !loading && history.length > 1,
    next,
    previous,
  };
}
