import { motion, useReducedMotion } from "motion/react";
import { FiSunrise, FiCheckCircle } from "react-icons/fi";

import { cn } from "@/utils/cn";

import type { StorySession } from "@/types/story-session";

interface StoryEndingScreenProps {
  session: StorySession;
  className?: string;
}

const STATE_CONFIG = [
  {
    index: 0,
    label: "Reflection",
    color: "bg-violet-400",
  },
  {
    index: 1,
    label: "Connection",
    color: "bg-pink-400",
  },
  {
    index: 2,
    label: "Rest",
    color: "bg-emerald-400",
  },
] as const;

export function StoryEndingScreen({
  session,
  className,
}: StoryEndingScreenProps) {
  const reduceMotion = useReducedMotion();

  if (session.status !== "completed") {
    return null;
  }

  const summary = session.matrixSummary;

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.5,
      }}
      className={cn(
        "space-y-6 rounded-2xl border p-5 sm:p-7",
        "border-amber-300/20",
        "bg-gradient-to-b from-amber-300/10 to-violet-400/5",
        className,
      )}
    >
      {/* Completion header */}
      <header className="flex flex-col items-center gap-3 text-center">
        <div
          className={cn(
            "flex size-16 items-center justify-center",
            "rounded-full border border-amber-300/20",
            "bg-amber-300/10 text-amber-200",
          )}
        >
          <FiSunrise aria-hidden="true" className="size-8" />
        </div>

        <h3 className="text-xl font-semibold text-amber-100">
          Journey Completed
        </h3>

        <p className="text-sm text-slate-400">
          Every choice became part of your story.
        </p>
      </header>

      {/* Journey statistics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-slate-400">Choices made</p>

          <p className="mt-2 text-2xl font-semibold text-amber-100">
            {session.stepCount}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-slate-400">Journey</p>

          <p className="mt-2 text-2xl font-semibold text-amber-100">
            #{session.runNumber}
          </p>
        </div>
      </div>

      {/* Initial and final state comparison */}
      {summary ? (
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-slate-200">
            Your Narrative Journey
          </h4>

          {STATE_CONFIG.map((item) => {
            const initial = summary.initialState[item.index] * 100;

            const final = summary.finalState[item.index] * 100;

            const difference = final - initial;

            return (
              <div key={item.label} className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300">{item.label}</span>

                  <span className="font-mono text-slate-300">
                    {initial.toFixed(1)}%{" → "}
                    {final.toFixed(1)}%
                  </span>
                </div>

                <div
                  role="meter"
                  aria-label={`Final ${item.label} state`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={final}
                  className="h-2 overflow-hidden rounded-full bg-white/10"
                >
                  <motion.div
                    initial={{
                      width: `${initial}%`,
                    }}
                    animate={{
                      width: `${final}%`,
                    }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.7,
                    }}
                    className={cn("h-full rounded-full", item.color)}
                  />
                </div>

                <p className="text-right text-xs text-slate-400">
                  {difference >= 0 ? "+" : ""}
                  {difference.toFixed(1)} percentage points
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-slate-400">
          Reload your journey to view its matrix summary.
        </p>
      )}

      {/* Save status */}
      <div
        className={cn(
          "flex items-center justify-center gap-2",
          "rounded-xl border border-emerald-300/20",
          "bg-emerald-400/5 p-3",
          "text-xs text-emerald-200",
        )}
      >
        <FiCheckCircle aria-hidden="true" />
        Your story journey has been saved.
      </div>

      {summary && !summary.consistent && (
        <p className="text-xs text-amber-200">
          The saved journey contains a matrix inconsistency. Inspect the State
          Matrix Lens for details.
        </p>
      )}
    </motion.section>
  );
}
