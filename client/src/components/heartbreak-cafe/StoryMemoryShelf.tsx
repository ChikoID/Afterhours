import { useEffect, useState } from "react";

import {
  FiArchive,
  FiBookOpen,
  FiChevronRight,
  FiRefreshCw,
  FiX,
} from "react-icons/fi";

import { cn } from "@/utils/cn";

import { useStoryCollection } from "@/hooks/useStoryCollection";

import { storySessionService } from "@/services/story-session.service";

import type { CompletedJourneyDetail } from "@/types/story-collection";

interface StoryMemoryShelfProps {
  onResume: (slug: string) => void;
  className?: string;
}

interface DetailResult {
  endingId: number;
  journey: CompletedJourneyDetail | null;
  error: string;
}

const STATE_LABELS = ["Reflection", "Connection", "Rest"] as const;

export function StoryMemoryShelf({
  onResume,
  className,
}: StoryMemoryShelfProps) {
  const collection = useStoryCollection();

  const [activeTab, setActiveTab] = useState<"active" | "completed">(
    "completed",
  );

  const [selectedEnding, setSelectedEnding] = useState<number | null>(null);

  const [detailResult, setDetailResult] = useState<DetailResult | null>(null);

  const [detailRevision, setDetailRevision] = useState(0);

  useEffect(() => {
    if (selectedEnding === null) {
      return;
    }

    let active = true;

    storySessionService
      .getCompletedJourney(selectedEnding)
      .then(({ journey }) => {
        if (!active) return;

        setDetailResult({
          endingId: selectedEnding,
          journey,
          error: "",
        });
      })
      .catch((error) => {
        if (!active) return;

        setDetailResult({
          endingId: selectedEnding,
          journey: null,

          error:
            error instanceof Error ? error.message : "Unable to load journey.",
        });
      });

    return () => {
      active = false;
    };
  }, [selectedEnding, detailRevision]);

  const currentDetail =
    selectedEnding !== null && detailResult?.endingId === selectedEnding
      ? detailResult
      : null;

  const journey = currentDetail?.journey ?? null;

  function closeDetail() {
    setSelectedEnding(null);
  }

  return (
    <section
      className={cn(
        "space-y-6 rounded-3xl border p-5 sm:p-7",
        "border-rose-300/15 bg-slate-900/70",
        className,
      )}
    >
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex size-12 items-center justify-center",
              "rounded-xl bg-emerald-300/10",
              "text-emerald-200",
            )}
          >
            <FiArchive aria-hidden="true" className="size-6" />
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rose-100">
              Memory Shelf
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Revisit the journeys you have collected.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            role="status"
            className={cn(
              "flex items-center gap-2 text-xs",
              collection.realtime ? "text-emerald-300" : "text-slate-400",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-2 rounded-full",
                collection.realtime ? "bg-emerald-400" : "bg-slate-500",
              )}
            />

            {collection.realtime ? "Live sync" : "Periodic sync"}
          </span>

          <button
            type="button"
            aria-label="Refresh story collection"
            disabled={collection.loading || collection.refreshing}
            onClick={collection.refresh}
            className={cn(
              "rounded-lg border border-white/10",
              "p-2 text-slate-300 hover:bg-white/5",
              "disabled:opacity-50",
            )}
          >
            <FiRefreshCw aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            ["active", "In Progress"],
            ["completed", "Completed"],
          ] as const
        ).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            aria-pressed={activeTab === tab}
            onClick={() => {
              setActiveTab(tab);
              closeDetail();
            }}
            className={cn(
              "rounded-xl border p-3 text-sm",
              "transition-colors",
              activeTab === tab
                ? "border-rose-300/30 bg-rose-300/10 text-rose-100"
                : "border-white/10 bg-white/5 text-slate-400",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Loading and error states */}
      {collection.loading && (
        <p role="status" className="py-5 text-center text-sm text-slate-400">
          Loading your journeys...
        </p>
      )}

      {collection.error && (
        <p role="alert" className="text-sm text-rose-200">
          {collection.error}
        </p>
      )}

      {/* Current journeys */}
      {!collection.loading && !collection.error && activeTab === "active" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {collection.activeJourneys.map((item) => (
            <article
              key={item.sessionId}
              className={cn(
                "space-y-3 rounded-xl border p-4",
                "border-white/10 bg-white/5",
              )}
            >
              <h3 className="font-medium text-rose-100">{item.story.title}</h3>

              <p className="text-sm text-slate-300">{item.currentNodeTitle}</p>

              <p className="text-xs text-slate-400">
                Journey #{item.runNumber}
                {" · "}
                {item.stepCount} choices made
              </p>

              <button
                type="button"
                onClick={() => onResume(item.story.slug)}
                className={cn(
                  "flex w-full items-center",
                  "justify-between rounded-lg",
                  "bg-rose-300/10 px-3 py-2.5",
                  "text-sm text-rose-200",
                  "hover:bg-rose-300/20",
                )}
              >
                Continue Journey
                <FiChevronRight aria-hidden="true" />
              </button>
            </article>
          ))}

          {collection.activeJourneys.length === 0 && (
            <p className="text-sm text-slate-400">
              You have no active journeys. Begin a story from the notebook.
            </p>
          )}
        </div>
      )}

      {/* Completed journeys */}
      {!collection.loading &&
        !collection.error &&
        activeTab === "completed" && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {collection.completedJourneys.map((item) => (
                <button
                  key={item.endingId}
                  type="button"
                  onClick={() => setSelectedEnding(item.endingId)}
                  aria-pressed={selectedEnding === item.endingId}
                  className={cn(
                    "flex items-start gap-3",
                    "rounded-xl border p-4 text-left",
                    "transition-colors",
                    selectedEnding === item.endingId
                      ? "border-amber-300/40 bg-amber-300/10"
                      : "border-white/10 bg-white/5 hover:bg-white/10",
                  )}
                >
                  <FiBookOpen
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-amber-200"
                  />

                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-xs text-slate-400">{item.story.title}</p>

                    <h3 className="font-medium text-amber-100">
                      {item.ending.title}
                    </h3>

                    <p className="text-xs text-slate-400">
                      Journey #{item.runNumber}
                      {" · "}
                      {item.stepCount} choices
                    </p>
                  </div>

                  <FiChevronRight
                    aria-hidden="true"
                    className="shrink-0 text-slate-400"
                  />
                </button>
              ))}
            </div>

            {collection.completedJourneys.length === 0 && (
              <p className="text-sm text-slate-400">
                {collection.isLatestPage
                  ? "Complete an interactive story to collect your first ending."
                  : "No more completed journeys."}
              </p>
            )}

            {/* Cursor pagination */}
            <div className="flex flex-wrap gap-3">
              {!collection.isLatestPage && (
                <button
                  type="button"
                  onClick={() => {
                    closeDetail();
                    collection.backToLatest();
                  }}
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"
                >
                  Back to latest
                </button>
              )}

              {collection.hasOlder && (
                <button
                  type="button"
                  disabled={collection.loading || collection.refreshing}
                  onClick={() => {
                    closeDetail();
                    collection.loadOlder();
                  }}
                  className={cn(
                    "rounded-lg border border-white/10",
                    "px-3 py-2 text-xs text-slate-300",
                    "disabled:opacity-50",
                  )}
                >
                  Show older journeys
                </button>
              )}
            </div>
          </div>
        )}

      {/* Completed journey detail */}
      {selectedEnding !== null && activeTab === "completed" && (
        <div
          className={cn(
            "space-y-5 rounded-2xl border p-5",
            "border-amber-300/15",
            "bg-slate-950/40",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-medium text-amber-100">Journey Details</h3>

            <button
              type="button"
              aria-label="Close journey details"
              onClick={closeDetail}
              className="rounded-lg p-2 text-slate-400 hover:bg-white/5"
            >
              <FiX aria-hidden="true" />
            </button>
          </div>

          {!currentDetail && (
            <p role="status" className="text-sm text-slate-400">
              Loading journey details...
            </p>
          )}

          {currentDetail?.error && (
            <div className="space-y-2">
              <p role="alert" className="text-sm text-rose-200">
                {currentDetail.error}
              </p>

              <button
                type="button"
                onClick={() => setDetailRevision((previous) => previous + 1)}
                className="text-xs text-slate-300 underline"
              >
                Retry
              </button>
            </div>
          )}

          {journey && (
            <>
              <div>
                <p className="text-xs text-slate-400">
                  {journey.story.title}
                  {" · "}
                  Journey #{journey.runNumber}
                </p>

                <h4 className="mt-2 text-xl font-semibold text-amber-100">
                  {journey.ending.title}
                </h4>
              </div>

              {/* Final narrative state */}
              <div className="space-y-3">
                <h5 className="text-sm text-slate-300">
                  Final Narrative State
                </h5>

                {STATE_LABELS.map((label, index) => {
                  const value = journey.finalState[index] * 100;

                  return (
                    <div key={label} className="space-y-2">
                      <div className="flex justify-between text-xs text-slate-300">
                        <span>{label}</span>
                        <span>{value.toFixed(1)}%</span>
                      </div>

                      <div
                        role="meter"
                        aria-label={label}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={value}
                        className="h-2 overflow-hidden rounded-full bg-white/10"
                      >
                        <div
                          className={cn(
                            "h-full rounded-full",
                            ["bg-violet-400", "bg-pink-400", "bg-emerald-400"][
                              index
                            ],
                          )}
                          style={{
                            width: `${value}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Historical choices */}
              <details className="rounded-xl border border-white/10 p-4">
                <summary className="cursor-pointer text-sm text-slate-200">
                  Choice History
                </summary>

                <ol className="mt-4 space-y-3">
                  {journey.history.map((step) => (
                    <li
                      key={step.stepNumber}
                      className="border-l border-violet-300/20 pl-4"
                    >
                      <p className="text-xs text-slate-400">
                        Step {step.stepNumber}
                      </p>

                      <p className="mt-1 text-sm text-slate-200">
                        {step.choiceLabel}
                      </p>

                      <p className="mt-1 text-xs text-violet-300">
                        {step.toNodeTitle}
                      </p>
                    </li>
                  ))}
                </ol>
              </details>

              {/* Historical matrix */}
              <details className="rounded-xl border border-white/10 p-4">
                <summary className="cursor-pointer text-sm text-violet-200">
                  Journey Matrix
                </summary>

                <div className="mt-4 space-y-3">
                  <p className="text-xs text-slate-400">
                    Composed transition matrix
                  </p>

                  <div className="overflow-x-auto">
                    <table
                      aria-label="Composed transition matrix"
                      className="mx-auto border-x-2 border-violet-300/40 font-mono text-xs text-violet-100"
                    >
                      <tbody>
                        {journey.matrixSummary.composedMatrix.map(
                          (row, rowIndex) => (
                            <tr key={rowIndex}>
                              {row.map((value, columnIndex) => (
                                <td
                                  key={columnIndex}
                                  className="px-3 py-2 text-center"
                                >
                                  {value.toFixed(4)}
                                </td>
                              ))}
                            </tr>
                          ),
                        )}
                      </tbody>
                    </table>
                  </div>

                  <p
                    className={cn(
                      "text-xs",
                      journey.matrixSummary.consistent
                        ? "text-emerald-300"
                        : "text-amber-200",
                    )}
                  >
                    {journey.matrixSummary.consistent
                      ? "Matrix calculation matches the saved journey."
                      : "A matrix inconsistency was detected."}
                  </p>
                </div>
              </details>
            </>
          )}
        </div>
      )}
    </section>
  );
}
