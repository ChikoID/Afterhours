import { useState } from "react";

import { FiPlay, FiRotateCcw, FiArrowRight, FiBookOpen } from "react-icons/fi";

import { cn } from "@/utils/cn";

import { useStorySession } from "@/hooks/useStorySession";

import StoryProgressBadge from "@/components/story-session/StoryProgressBadge";

import StateVectorBars from "@/components/state-transition/StateVectorBars";

interface StorySessionPanelProps {
  slug: string;
  className?: string;
}

export function StorySessionPanel({
  slug,
  className,
}: StorySessionPanelProps) {
  const progress = useStorySession(slug);

  const [expanded, setExpanded] = useState(false);

  const session = progress.session;

  const lastStep = session?.history[session.history.length - 1];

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
            disabled={progress.busy}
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
          disabled={progress.busy}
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
              disabled={progress.busy}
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
              disabled={progress.busy}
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
            <>
              <div
                className={cn(
                  "space-y-3 rounded-2xl p-5",
                  "border border-white/10",
                  "bg-slate-950/40",
                )}
              >
                {session.currentNode.isEnding && (
                  <span className="text-xs font-medium text-emerald-200">
                    Story ending
                  </span>
                )}

                <h4 className="text-lg font-medium text-amber-100">
                  {session.currentNode.title}
                </h4>

                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                  {session.currentNode.narrative}
                </p>
              </div>

              <StateVectorBars
                state={session.state}
                previousState={lastStep?.stateBefore}
              />

              {!progress.isCompleted && (
                <div className="space-y-3">
                  {session.choices.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={progress.busy}
                      onClick={() => void progress.choose(choice.id)}
                      className={cn(
                        "flex w-full items-center",
                        "justify-between gap-3",
                        "rounded-xl border p-4",
                        "border-rose-300/15",
                        "bg-rose-300/5",
                        "text-left text-sm text-rose-100",
                        "hover:bg-rose-300/10",
                        "disabled:opacity-40",
                      )}
                    >
                      {choice.label}

                      <FiArrowRight aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}

              {progress.busy && (
                <p role="status" className="text-xs text-slate-400">
                  Saving story progress...
                </p>
              )}

              {progress.isCompleted && (
                <p
                  role="status"
                  className={cn(
                    "rounded-xl p-4",
                    "bg-emerald-400/5",
                    "text-sm text-emerald-200",
                  )}
                >
                  Your journey is complete.
                </p>
              )}

              {session.history.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-medium text-slate-400">
                    Recent choices
                  </h4>

                  {session.history.slice(-3).map((step) => (
                    <p key={step.stepNumber} className="text-xs text-slate-300">
                      {step.stepNumber}. {step.choiceLabel}
                    </p>
                  ))}
                </div>
              )}

              <button
                type="button"
                disabled={progress.busy}
                onClick={() => setExpanded(false)}
                className={cn(
                  "w-full rounded-xl p-3",
                  "border border-white/10",
                  "text-sm text-slate-300",
                  "hover:bg-white/5",
                  "disabled:opacity-40",
                )}
              >
                Save and close
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}

export default StorySessionPanel;
