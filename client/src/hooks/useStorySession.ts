import { useEffect, useRef, useState } from "react";

import { useStoryRealtime } from "@/contexts/story-realtime-context";

import { ApiRequestError } from "@/services/api";

import { storySessionService } from "@/services/story-session.service";

import type {
  StorySession,
  UpdatedStorySessionResponse,
} from "@/types/story-session";

interface SessionView {
  slug: string;
  session: StorySession | null;
  busy: boolean;
  error: string;
}

interface SessionController {
  slug: string;
  refresh: () => Promise<void>;

  mutate: (
    action: () => Promise<UpdatedStorySessionResponse>,
  ) => Promise<boolean>;
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function useStorySession(slug: string) {
  const { subscribe } = useStoryRealtime();

  const [view, setView] = useState<SessionView | null>(null);

  const controller = useRef<SessionController | null>(null);

  useEffect(() => {
    let disposed = false;
    let running = false;
    let refreshQueued = false;

    function publish(session: StorySession | null, error = "") {
      if (disposed) return;

      setView({
        slug,
        session,
        busy: false,
        error,
      });
    }

    function markBusy() {
      if (disposed) return;

      setView((previous) =>
        previous?.slug === slug
          ? {
              ...previous,
              busy: true,
            }
          : previous,
      );
    }

    function finish() {
      running = false;

      if (refreshQueued && !disposed) {
        refreshQueued = false;

        void refresh();
      }
    }

    async function refresh(): Promise<void> {
      if (disposed) return;

      if (running) {
        refreshQueued = true;
        return;
      }

      running = true;
      markBusy();

      try {
        const result = await storySessionService.getByStory(slug);

        publish(result.session);
      } catch (error) {
        if (disposed) return;

        const unauthorized =
          error instanceof ApiRequestError &&
          (error.status === 401 || error.status === 403);

        setView((previous) => ({
          slug,

          session:
            !unauthorized && previous?.slug === slug ? previous.session : null,

          busy: false,

          error: getErrorMessage(error, "Unable to load story progress."),
        }));
      } finally {
        finish();
      }
    }

    async function mutate(
      action: () => Promise<UpdatedStorySessionResponse>,
    ): Promise<boolean> {
      if (disposed || running) {
        return false;
      }

      running = true;
      markBusy();

      try {
        const result = await action();

        if (disposed) {
          return false;
        }

        publish(result.session);

        return true;
      } catch (error) {
        if (disposed) {
          return false;
        }

        const message = getErrorMessage(error, "Unable to update story.");

        // Confirm the current server state,
        // even if the mutation response failed.
        try {
          const latest = await storySessionService.getByStory(slug);

          publish(latest.session, message);
        } catch {
          publish(
            null,
            "Unable to confirm progress. Reload before continuing.",
          );
        }

        return false;
      } finally {
        finish();
      }
    }

    const currentController = {
      slug,
      refresh,
      mutate,
    };

    controller.current = currentController;

    const unsubscribe = subscribe(() => {
      void refresh();
    });

    // Initial load without resetting
    // an existing view synchronously.
    queueMicrotask(() => {
      if (!disposed) {
        void refresh();
      }
    });

    return () => {
      disposed = true;
      unsubscribe();

      if (controller.current === currentController) {
        controller.current = null;
      }
    };
  }, [slug, subscribe]);

  const current = view?.slug === slug ? view : null;

  const session = current?.session ?? null;
  const loading = current === null;
  const busy = current?.busy ?? false;
  const error = current?.error ?? "";

  function runAction(action: () => Promise<UpdatedStorySessionResponse>) {
    const active = controller.current;

    if (!active || active.slug !== slug || loading || busy || error) {
      return Promise.resolve(false);
    }

    return active.mutate(action);
  }

  function start() {
    return runAction(() => storySessionService.start(slug));
  }

  function choose(choiceId: number) {
    if (
      !session ||
      session.status !== "in_progress" ||
      !session.choices.some((choice) => choice.id === choiceId)
    ) {
      return Promise.resolve(false);
    }

    return runAction(() =>
      storySessionService.choose(session.id, choiceId, session.revision),
    );
  }

  function restart() {
    if (!session) {
      return Promise.resolve(false);
    }

    return runAction(() =>
      storySessionService.restart(session.id, session.revision),
    );
  }

  function reload() {
    const active = controller.current;

    if (active?.slug === slug) {
      void active.refresh();
    }
  }

  return {
    session,
    loading,
    busy,
    error,

    start,
    choose,
    restart,
    reload,

    isCompleted: session?.status === "completed",
  };
}
