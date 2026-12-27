import { useState } from "react";

import { FiPlay, FiRotateCcw, FiBookOpen } from "react-icons/fi";

import { cn } from "@/utils/cn";

import { useStorySession } from "@/hooks/useStorySession";

import StoryProgressBadge from "@/components/story-session/StoryProgressBadge";

import { InteractiveStoryPlayer } from "@/components/story-player/InteractiveStoryPlayer";

interface StorySessionPanelProps {
  slug: string;
  className?: string;
}

export function StorySessionPanel({ slug, className }: StorySessionPanelProps) {
  const progress = useStorySession(slug);

  const [expanded, setExpanded] = useState(false);

  const session = progress.session;

  async function startStory() {
    const started = await progress.start();

    if (started) {
      setExpanded(true);
    }
  }

  async function restartStory() {
    if (!session || progress.busy) return;

    const confirmed = window.confirm(
      "Restart this story from the beginning? " +
        "Your previous journey will remain in the history.",
    );

    if (!confirmed) return;

    const restarted = await progress.restart();

    if (restarted) {
      setExpanded(true);
    }
  }

  return (
    <section
      className={cn(
        "space-y-5 rounded-2xl p-5",
        "border border-rose-300/15",
        "bg-slate-900/60",
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-medium text-rose-100">
          <FiBookOpen aria-hidden="true" />
          Your Story
        </h3>

        {!progress.loading && (session || !progress.error) && (
          <StoryProgressBadge status={session?.status ?? "not_started"} />
        )}
      </header>

      {progress.loading && (
        <p role="status" className="text-sm text-slate-400">
          Loading story progress...
        </p>
      )}

      {progress.error && (
        <div role="alert" className="space-y-2 text-sm text-rose-200">
          <p>{progress.error}</p>

          <button
            type="button"
            disabled={progress.busy || Boolean(progress.error)}
            onClick={progress.reload}
            className="underline disabled:opacity-50"
          >
            Reload progress
          </button>
        </div>
      )}

      {!progress.loading && !session && !progress.error && (
        <button
          type="button"
          disabled={progress.busy || Boolean(progress.error)}
          onClick={() => void startStory()}
          className={cn(
            "flex w-full items-center",
            "justify-center gap-2 rounded-xl",
            "bg-rose-200 px-5 py-3",
            "text-sm font-semibold text-slate-950",
            "hover:bg-rose-100",
            "disabled:opacity-50",
          )}
        >
          <FiPlay aria-hidden="true" />

          {progress.busy ? "Starting story..." : "Start Story"}
        </button>
      )}

      {!progress.loading && session && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              Journey {session.runNumber}
              {" · "}
              {session.stepCount} choices made
            </span>

            <button
              type="button"
              disabled={progress.busy || Boolean(progress.error)}
              onClick={() => void restartStory()}
              className={cn(
                "inline-flex items-center gap-2",
                "rounded-lg border border-white/10",
                "px-3 py-2 text-xs text-slate-300",
                "hover:bg-white/5",
                "disabled:opacity-40",
              )}
            >
              <FiRotateCcw />
              Restart
            </button>
          </div>

          {!expanded ? (
            <button
              type="button"
              disabled={progress.busy || Boolean(progress.error)}
              onClick={() => setExpanded(true)}
              className={cn(
                "flex w-full items-center",
                "justify-center gap-2 rounded-xl",
                "bg-rose-200 px-5 py-3",
                "text-sm font-semibold text-slate-950",
                "hover:bg-rose-100",
                "disabled:opacity-50",
              )}
            >
              <FiPlay aria-hidden="true" />

              {progress.isCompleted ? "View Ending" : "Resume Story"}
            </button>
          ) : (
            <InteractiveStoryPlayer
              session={session}
              busy={progress.busy || progress.loading}
              blocked={Boolean(progress.error)}
              onChoose={(choiceId) => {
                if (!progress.error) {
                  void progress.choose(choiceId);
                }
              }}
            />
          )}
        </>
      )}
    </section>
  );
}

export default StorySessionPanel;
