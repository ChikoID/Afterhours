import { useEffect, useRef, useState } from "react";

import { storySessionService } from "@/services/story-session.service";

import type {
  StorySession,
  UpdatedStorySessionResponse,
} from "@/types/story-session";

export function useStorySession(slug: string) {
  const [session, setSession] = useState<StorySession | null>(null);

  const [busy, setBusy] = useState(false);
  const [busyKey, setBusyKey] = useState("");
  const [actionError, setActionError] = useState<{
    slug: string;
    revision: number;
    message: string;
  } | null>(null);

  const [revision, setRevision] = useState(0);
  const [loadResult, setLoadResult] = useState<{
    slug: string;
    revision: number;
    error: string | null;
  } | null>(null);

  const pending = useRef(false);
  const generation = useRef(0);

  const isCurrentLoad =
    loadResult?.slug === slug && loadResult.revision === revision;
  const loading = !isCurrentLoad;
  const currentSession = isCurrentLoad ? session : null;
  const busyActive = busy && busyKey === `${slug}:${revision}`;
  const currentActionError =
    actionError?.slug === slug && actionError.revision === revision
      ? actionError.message
      : "";
  const error = isCurrentLoad
    ? (loadResult.error ?? currentActionError)
    : "";

  useEffect(() => {
    let active = true;

    const requestGeneration = ++generation.current;
    pending.current = false;

    storySessionService
      .getByStory(slug)
      .then((result) => {
        if (!active || generation.current !== requestGeneration) return;

        setSession(result.session);
        setLoadResult({ slug, revision, error: null });
      })
      .catch((error) => {
        if (!active || generation.current !== requestGeneration) return;

        setSession(null);
        setLoadResult({
          slug,
          revision,
          error:
            error instanceof Error
              ? error.message
              : "Unable to load story session.",
        });
      });

    return () => {
      active = false;
    };
  }, [slug, revision]);

  async function runAction(
    action: () => Promise<UpdatedStorySessionResponse>,
  ): Promise<boolean> {
    if (pending.current || loading) {
      return false;
    }

    const requestGeneration = generation.current;

    pending.current = true;

    setBusyKey(`${slug}:${revision}`);
    setBusy(true);
    setActionError(null);

    try {
      const result = await action();

      if (generation.current !== requestGeneration) {
        return false;
      }

      setSession(result.session);

      return true;
    } catch (error) {
      if (generation.current !== requestGeneration) {
        return false;
      }

      setActionError({
        slug,
        revision,
        message:
          error instanceof Error ? error.message : "Unable to update story.",
      });

      // Synchronize with the server again.
      // The request may have failed after
      // its transaction was committed.
      try {
        const latest = await storySessionService.getByStory(slug);

        if (generation.current === requestGeneration) {
          setSession(latest.session);
        }
      } catch {
        if (generation.current === requestGeneration) {
          setActionError({
            slug,
            revision,
            message: "Unable to confirm progress. Reload before continuing.",
          });

          setSession(null);
        }
      }

      return false;
    } finally {
      if (generation.current === requestGeneration) {
        pending.current = false;
        setBusy(false);
      }
    }
  }

  function start() {
    return runAction(() => storySessionService.start(slug));
  }

  function choose(choiceId: number) {
    if (
      !currentSession ||
      currentSession.status !== "in_progress" ||
      !currentSession.choices.some((choice) => choice.id === choiceId)
    ) {
      return Promise.resolve(false);
    }

    return runAction(() =>
      storySessionService.choose(
        currentSession.id,
        choiceId,
        currentSession.revision,
      ),
    );
  }

  function restart() {
    if (!currentSession) {
      return Promise.resolve(false);
    }

    return runAction(() =>
      storySessionService.restart(
        currentSession.id,
        currentSession.revision,
      ),
    );
  }

  function reload() {
    if (pending.current) return;

    setRevision((previous) => previous + 1);
  }

  return {
    session: currentSession,
    loading,
    busy: busyActive,
    error,

    start,
    choose,
    restart,
    reload,

    isCompleted: currentSession?.status === "completed",
  };
}
