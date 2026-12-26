import { useEffect, useState } from "react";

import { storyService } from "@/services/story.service";
import { ApiRequestError } from "@/services/api";
import type { Story, StoryInput } from "@/types/story";
import { lanternService } from "@/services/lantern.service";

interface StoryDraft extends StoryInput {
  id: number | null;
}

function createDraft(story?: Story): StoryDraft {
  return {
    id: story?.id ?? null,
    title: story?.title ?? "",
    content: story?.content ?? "",
    emotions: story ? [...story.emotions] : [0, 0, 0, 0],
  };
}

function getErrorMessage(error: unknown): string {
  if (
    error instanceof ApiRequestError &&
    "status" in error &&
    error.status === 401
  ) {
    return "Your session has expired. Keep a copy of any unsaved writing before signing in again.";
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export function useQuietRoom() {
  const [draft, setDraft] = useState<StoryDraft>(() => createDraft());
  const [savedDraft, setSavedDraft] = useState<StoryDraft>(() => createDraft());
  const [stories, setStories] = useState<Story[]>([]);
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loadVersion, setLoadVersion] = useState(0);
  const [error, setError] = useState("");
  const [journalError, setJournalError] = useState("");
  const [success, setSuccess] = useState("");
  const [publishing, setPublishing] = useState(false);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(savedDraft);

  const isValid =
    draft.title.trim().length >= 1 &&
    draft.title.trim().length <= 120 &&
    draft.content.trim().length >= 1 &&
    draft.content.trim().length <= 5000;

  const isBusy = loading || loadingMore || saving || deleting || publishing;
  const canRelease = draft.id !== null && !isDirty && !isBusy;

  const canSave = isValid && isDirty && !isBusy;

  useEffect(() => {
    let active = true;

    async function loadStories() {
      try {
        const result = await storyService.getAll();

        if (!active) return;

        setStories(result.stories);

        setNextCursor(result.nextCursor);

        setJournalError("");
      } catch (error) {
        if (!active) return;

        setJournalError(getErrorMessage(error));
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadStories();

    return () => {
      active = false;
    };
  }, [loadVersion]);

  useEffect(() => {
    if (!isDirty) return;

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();

      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDirty]);

  function reloadJournal() {
    setLoading(true);

    setJournalError("");

    setLoadVersion((current) => current + 1);
  }

  function confirmDiscard(): boolean {
    if (!isDirty) {
      return true;
    }

    return window.confirm("You have unsaved writing. Discard your changes?");
  }

  function startNew(): boolean {
    if (isBusy || !confirmDiscard()) {
      return false;
    }

    const emptyDraft = createDraft();

    setDraft(emptyDraft);
    setSavedDraft(emptyDraft);
    setError("");
    setSuccess("");

    return true;
  }

  function openStory(story: Story): boolean {
    if (isBusy) return false;

    if (draft.id === story.id) {
      return true;
    }

    if (!confirmDiscard()) {
      return false;
    }

    const nextDraft = createDraft(story);

    setDraft(nextDraft);
    setSavedDraft(nextDraft);
    setError("");
    setSuccess("");

    return true;
  }

  function updateDraft(input: StoryInput) {
    setDraft((current) => ({
      ...current,
      ...input,
    }));

    setError("");

    setSuccess("");
  }

  async function saveStory() {
    if (!canSave) return;

    setSaving(true);

    setError("");

    setSuccess("");

    try {
      const input: StoryInput = {
        title: draft.title,

        content: draft.content,

        emotions: draft.emotions,
      };

      const result =
        draft.id === null
          ? await storyService.create(input)
          : await storyService.update(draft.id, input);

      const nextDraft = createDraft(result.story);

      setDraft(nextDraft);

      setSavedDraft(nextDraft);

      setSuccess("Your story has been saved privately.");

      reloadJournal();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function removeStory(storyId: number) {
    if (isBusy) return;

    const isCurrentStory = draft.id === storyId;

    const message =
      isCurrentStory && isDirty
        ? "Delete this story and discard your unsaved changes?"
        : "Delete this story permanently?";

    if (!window.confirm(message)) {
      return;
    }

    setDeleting(true);

    setError("");

    setSuccess("");

    try {
      await storyService.remove(storyId);

      setStories((current) => current.filter((story) => story.id !== storyId));

      if (isCurrentStory) {
        const emptyDraft = createDraft();

        setDraft(emptyDraft);

        setSavedDraft(emptyDraft);
      }

      setSuccess("Your story has been deleted.");

      reloadJournal();
    } catch (error) {
      setJournalError(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  async function loadMoreStories() {
    if (nextCursor === null || isBusy) {
      return;
    }

    setLoadingMore(true);

    setJournalError("");

    try {
      const result = await storyService.getAll(nextCursor);

      setStories((current) => {
        const existingIds = new Set(current.map((story) => story.id));

        return [
          ...current,
          ...result.stories.filter((story) => !existingIds.has(story.id)),
        ];
      });

      setNextCursor(result.nextCursor);
    } catch (error) {
      setJournalError(getErrorMessage(error));
    } finally {
      setLoadingMore(false);
    }
  }

  async function releaseStory() {
    if (!canRelease || draft.id === null) return;

    const confirmed = window.confirm(
      "Release your lantern anonymously?\n\n" +
        "Your story and emotions will be visible " +
        "to signed-in AFTERHOURS users.\n\n" +
        "Your username and avatar will not be shown. " +
        "Please remove personal or identifying details " +
        "from your story before publishing.",
    );

    if (!confirmed) return;

    setPublishing(true);
    setError("");
    setSuccess("");

    try {
      await lanternService.release(draft.id);

      const emptyDraft = {
        id: null,
        title: "",
        content: "",
        emotions: [0, 0, 0, 0] as typeof draft.emotions,
      };

      setDraft(emptyDraft);
      setSavedDraft(emptyDraft);

      setSuccess("Your lantern is now floating on Lantern Lake.");

      await reloadJournal();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to release your lantern.",
      );
    } finally {
      setPublishing(false);
    }
  }

  return {
    draft,
    stories,
    nextCursor,

    loading,
    loadingMore,
    saving,
    deleting,

    isDirty,
    isBusy,
    canSave,

    error,
    journalError,
    success,

    updateDraft,
    startNew,
    openStory,
    saveStory,
    removeStory,
    loadMoreStories,
    reloadJournal,
    confirmDiscard,

    publishing,
    canRelease,
    releaseStory,
  };
}
