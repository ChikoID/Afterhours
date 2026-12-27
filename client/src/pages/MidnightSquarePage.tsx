import { Link } from "react-router";

import { motion, useReducedMotion } from "motion/react";

import {
  FiArrowLeft,
  FiMessageSquare,
  FiLoader,
  FiRefreshCw,
  FiAlertCircle,
} from "react-icons/fi";

import { cn } from "@/utils/cn";

import { useSquareTopics } from "@/hooks/useSquareTopics";

import { SquareTopicCard } from "@/components/midnight-square/SquareTopicCard";

export default function MidnightSquarePage() {
  const reduceMotion = useReducedMotion();

  const { topics, loading, error, reload } = useSquareTopics();

  return (
    <motion.main
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
      }}
      className={cn(
        "mx-auto w-full max-w-7xl",
        "space-y-8 px-4 py-6 sm:px-6 lg:px-8",
      )}
    >
      {/* Navigation */}
      <Link
        to="/world"
        className={cn(
          "inline-flex items-center gap-2",
          "text-sm text-slate-400",
          "transition-colors hover:text-violet-200",
        )}
      >
        <FiArrowLeft aria-hidden="true" />
        Back to World
      </Link>

      {/* Page header */}
      <header className="flex items-center gap-4">
        <div
          className={cn(
            "flex size-14 shrink-0 items-center",
            "justify-center rounded-2xl",
            "border border-violet-300/20",
            "bg-violet-300/10 text-violet-200",
          )}
        >
          <FiMessageSquare className="size-7" aria-hidden="true" />
        </div>

        <div>
          <h1
            className={cn(
              "text-2xl font-semibold tracking-tight",
              "text-violet-100 sm:text-3xl",
            )}
          >
            Midnight Square
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Different thoughts, shared under the same sky.
          </p>
        </div>
      </header>

      {/* Discussion topics */}
      <section
        aria-labelledby="square-topics-heading"
        aria-busy={loading}
        className={cn(
          "space-y-6 rounded-3xl",
          "border border-white/10",
          "bg-slate-900/40 p-5 sm:p-7",
        )}
      >
        <div>
          <h2
            id="square-topics-heading"
            className="text-xl font-semibold text-violet-100"
          >
            Discussion Board
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Explore different topics and perspectives.
          </p>
        </div>

        {/* Loading state */}
        {loading && (
          <div
            role="status"
            className={cn(
              "flex min-h-40 items-center justify-center",
              "gap-3 rounded-2xl",
              "border border-white/10",
              "text-sm text-slate-400",
            )}
          >
            <FiLoader
              aria-hidden="true"
              className="size-5 motion-safe:animate-spin"
            />
            Loading discussion topics...
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div
            role="alert"
            className={cn(
              "space-y-4 rounded-2xl",
              "border border-rose-300/20",
              "bg-rose-300/5 p-5",
            )}
          >
            <div className="flex items-center gap-3 text-rose-200">
              <FiAlertCircle aria-hidden="true" className="size-5 shrink-0" />

              <p className="text-sm">{error}</p>
            </div>

            <button
              type="button"
              onClick={reload}
              className={cn(
                "inline-flex items-center gap-2",
                "rounded-xl border border-white/10",
                "px-4 py-2 text-sm text-slate-200",
                "transition-colors hover:bg-white/5",
              )}
            >
              <FiRefreshCw aria-hidden="true" />
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && topics.length === 0 && (
          <p role="status" className="py-8 text-center text-sm text-slate-400">
            No discussion topics are available right now.
          </p>
        )}

        {/* Topic cards */}
        {!loading && !error && topics.length > 0 && (
          <div
            className={cn(
              "grid grid-cols-1 gap-4",
              "sm:grid-cols-2 lg:grid-cols-3",
            )}
          >
            {topics.map((topic) => (
              <SquareTopicCard key={topic.id} topic={topic} />
            ))}
          </div>
        )}
      </section>
    </motion.main>
  );
}
