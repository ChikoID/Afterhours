import { useState } from "react";
import { DEMO_LAKE_STORIES } from "@/data/demoLakeStories";
import { LANTERNS_PER_PAGE } from "@/config/lanternLakeSlots";
import type { LakeStory } from "@/types/lantern-lake";

export function useLanternLake() {
  const [page, setPage] = useState(0);
  const [selectedStory, setSelectedStory] = useState<LakeStory | null>(null);

  const stories = DEMO_LAKE_STORIES;
  const pageCount = Math.max(1, Math.ceil(stories.length / LANTERNS_PER_PAGE));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleStories = stories.slice(
    currentPage * LANTERNS_PER_PAGE,

    (currentPage + 1) * LANTERNS_PER_PAGE,
  );

  const hasPrevious = currentPage > 0;
  const hasNext = currentPage < pageCount - 1;

  function previousPage() {
    setPage((current) => Math.max(0, current - 1));
  }

  function nextPage() {
    setPage((current) => Math.min(pageCount - 1, current + 1));
  }

  function openStory(story: LakeStory) {
    setSelectedStory(story);
  }

  function closeStory() {
    setSelectedStory(null);
  }

  return {
    visibleStories,

    selectedStory,

    totalStories: stories.length,

    currentPage,
    pageCount,

    hasPrevious,
    hasNext,

    previousPage,
    nextPage,

    openStory,
    closeStory,
  };
}
