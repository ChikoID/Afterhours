import { feedbackKey } from "@/i18n/errors";
import { useEffect, useState } from "react";
import { interactiveStoryService } from "@/services/interactive-story.service";
import type {
  InteractiveStory,
  InteractiveStoryPreview,
} from "@/types/interactive-story";

export function useInteractiveStories() {
  const [stories, setStories] = useState<InteractiveStory[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [preview, setPreview] = useState<InteractiveStoryPreview | null>(null);
  const [revision, setRevision] = useState(0);
  const [previewRevision, setPreviewRevision] = useState(0);
  const [loadResult, setLoadResult] = useState<{
    revision: number;
    error: string | null;
  } | null>(null);
  const [previewLoadResult, setPreviewLoadResult] = useState<{
    slug: string;
    revision: number;
    error: string | null;
  } | null>(null);
  const isCurrentLoad =
    loadResult?.revision === revision;
  const loading = !isCurrentLoad;
  const error = isCurrentLoad ? (loadResult.error ?? "") : "";
  const isCurrentPreviewLoad =
    selectedSlug !== null &&
    previewLoadResult?.slug === selectedSlug &&
    previewLoadResult.revision === previewRevision;
  const loadingPreview = selectedSlug !== null && !isCurrentPreviewLoad;
  const previewError = isCurrentPreviewLoad
    ? (previewLoadResult.error ?? "")
    : "";

  useEffect(() => {
    let active = true;

    interactiveStoryService
      .getAll()
      .then((result) => {
        if (!active) return;

        setStories(result);
        setLoadResult({ revision, error: null });
      })
      .catch((error) => {
        if (!active) return;

        setStories([]);

        setLoadResult({
          revision,
          error:
            error instanceof Error
              ? feedbackKey(error)
              : "Unable to load stories.",
        });
      });

    return () => {
      active = false;
    };
  }, [revision]);

  useEffect(() => {
    if (!selectedSlug) return;

    const slug = selectedSlug;
    let active = true;

    interactiveStoryService
      .getPreview(slug)
      .then((result) => {
        if (!active) return;

        setPreview(result);
        setPreviewLoadResult({ slug, revision: previewRevision, error: null });
      })
      .catch((error) => {
        if (!active) return;

        setPreview(null);

        setPreviewLoadResult({
          slug,
          revision: previewRevision,
          error:
            error instanceof Error ? feedbackKey(error) : "Unable to open story.",
        });
      });

    return () => {
      active = false;
    };
  }, [selectedSlug, previewRevision]);

  function selectStory(slug: string) {
    if (selectedSlug === slug) return;

    setPreview(null);
    setPreviewRevision((previous) => previous + 1);
    setSelectedSlug(slug);
  }

  function closePreview() {
    setSelectedSlug(null);
    setPreview(null);
  }

  return {
    stories,
    selectedSlug,
    preview,
    loading,
    loadingPreview,
    error,
    previewError,

    selectStory,
    closePreview,

    reload: () => setRevision((previous) => previous + 1),

    reloadPreview: () => setPreviewRevision((previous) => previous + 1),
  };
}
