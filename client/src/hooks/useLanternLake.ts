import { feedbackKey } from "@/i18n/errors";
import { useCallback, useEffect, useState } from "react";
import { lanternService } from "@/services/lantern.service";
import { createLanternSocket } from "@/lib/lanternSocket";
import type { LakeStory, LanternPage } from "@/types/lantern-lake";

const EMPTY_PAGE: LanternPage = {
  stories: [],
  page: 1,
  pageCount: 1,
  total: 0,
};

export function useLanternLake() {
  const [data, setData] = useState<LanternPage>(EMPTY_PAGE);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [loadResult, setLoadResult] = useState<{
    page: number;
    revision: number;
    error: string | null;
  } | null>(null);
  const [realtime, setRealtime] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const isCurrentLoad =
    loadResult?.page === page && loadResult.revision === revision;
  const loading = !isCurrentLoad;
  const error =
    isCurrentLoad && loadResult.error !== null ? loadResult.error : "";
  const refresh = useCallback(() => {
    setRevision((previous) => previous + 1);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadLanterns() {
      try {
        const result = await lanternService.getAll(page);

        if (!active) return;

        setData(result);
        setLoadResult({ page, revision, error: null });
      } catch (error) {
        if (!active) return;

        setData(EMPTY_PAGE);
        setSelectedId(null);

        setLoadResult({
          page,
          revision,
          error:
            error instanceof Error
              ? feedbackKey(error)
              : "Unable to load Lantern Lake.",
        });
      }
    }

    void loadLanterns();

    return () => {
      active = false;
    };
  }, [page, revision]);

  useEffect(() => {
    const socket = createLanternSocket();

    function handleConnect() {
      setRealtime(true);
      refresh();
    }

    function handleDisconnect() {
      setRealtime(false);
    }

    function handleReleased() {
      refresh();
    }

    function handleChanged() {
      setSelectedId(null);
      refresh();
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleDisconnect);
    socket.on("lantern:released", handleReleased);
    socket.on("lantern:changed", handleChanged);
    socket.connect();

    const interval = window.setInterval(refresh, 20_000);

    return () => {
      window.clearInterval(interval);

      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleDisconnect);
      socket.off("lantern:released", handleReleased);
      socket.off("lantern:changed", handleChanged);

      socket.disconnect();
    };
  }, [refresh]);

  const selectedStory =
    data.stories.find((story) => story.id === selectedId) ?? null;

  function openStory(story: LakeStory) {
    setSelectedId(story.id);
  }

  function closeStory() {
    setSelectedId(null);
  }

  function previousPage() {
    if (loading || data.page <= 1) return;

    closeStory();
    setPage(data.page - 1);
  }

  function nextPage() {
    if (loading || data.page >= data.pageCount) {
      return;
    }

    closeStory();
    setPage(data.page + 1);
  }

  return {
    visibleStories: data.stories,
    currentPage: data.page - 1,
    pageCount: data.pageCount,
    totalStories: data.total,

    hasPrevious: !loading && data.page > 1,

    hasNext: !loading && data.page < data.pageCount,

    previousPage,
    nextPage,

    selectedStory,
    openStory,
    closeStory,

    loading,
    realtime,
    error,
    refresh,
    revision,
  };
}
