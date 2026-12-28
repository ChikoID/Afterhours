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

import { useEffect, useRef, useState } from "react";

import { MidnightSquareScene } from "@/components/midnight-square/MidnightSquareScene";

import { SquareHotspotPanel } from "@/components/midnight-square/SquareHotspotPanel";

import { SQUARE_HOTSPOTS } from "@/constants/square-hotspots";

import type { SquareHotspotId } from "@/types/square-hotspot";

import { SquareComposer } from "@/components/midnight-square/SquareComposer";

import { SquareDiscussionBoard } from "@/components/midnight-square/SquareDiscussionBoard";

import { PerspectiveFountain } from "@/components/midnight-square/PerspectiveFountain";

import { ReflectionJournal } from "@/components/midnight-square/ReflectionJournal";

import { SquareRealtimeProvider } from "@/contexts/SquareRealtimeProvider";

import { useSquareRealtime } from "@/hooks/useSquareRealtime";

import { useAuth } from "@/hooks/useAuth";

export default function MidnightSquarePage() {
  const { user } = useAuth();

  const userId = user?.id;

  return (
    <SquareRealtimeProvider key={userId ?? "guest"} userId={userId}>
      <MidnightSquareContent />
    </SquareRealtimeProvider>
  );
}

function MidnightSquareContent() {
  const { connected } = useSquareRealtime();
  const reduceMotion = useReducedMotion();
  const topicsRef = useRef<HTMLElement>(null);

  const panelRef = useRef<HTMLElement>(null);

  const [selection, setSelection] = useState<{
    id: SquareHotspotId;
  } | null>(null);

  const activeHotspot = selection?.id ?? null;

  const selectedHotspot = SQUARE_HOTSPOTS.find(
    (hotspot) => hotspot.id === activeHotspot,
  );

  function handleHotspotSelect(id: SquareHotspotId) {
    setSelection({ id });
  }

  useEffect(() => {
    if (!selection) return;

    const target =
      selection.id === "discussion" ? topicsRef.current : panelRef.current;

    if (!target) return;

    target.focus({
      preventScroll: true,
    });

    target.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [selection, reduceMotion]);

  const { topics, loading, error, reload } = useSquareTopics();
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);

  const [postRevision, setPostRevision] = useState(0);

  const [publishNotice, setPublishNotice] = useState<string | null>(null);

  function handlePublished(topicId: number) {
    setSelectedTopicId(topicId);

    setPostRevision((previous) => previous + 1);

    setPublishNotice("Your thought has been shared anonymously.");

    handleHotspotSelect("discussion");
  }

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

        <div className="flex flex-wrap items-center justify-between gap-3">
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

          <div
            role="status"
            className={cn(
              "inline-flex items-center gap-2",
              "rounded-full border px-3 py-1.5",
              "text-xs",
              connected
                ? "border-emerald-300/15 bg-emerald-300/5 text-emerald-200"
                : "border-amber-300/15 bg-amber-300/5 text-amber-200",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-2 rounded-full",
                connected ? "bg-emerald-300" : "bg-amber-300",
              )}
            />

            {connected ? "Live connection" : "Periodic synchronization"}
          </div>
        </div>
      </header>

      {/* Midnight Square Environment */}
      <MidnightSquareScene
        activeHotspot={activeHotspot}
        onHotspotSelect={handleHotspotSelect}
      />

      {/* Interactive Hotspot Panel */}
      {/* Active hotspot panel */}
      {selectedHotspot && selectedHotspot.id !== "discussion" && (
        <section
          ref={panelRef}
          tabIndex={-1}
          aria-label={selectedHotspot.title}
          className={cn("scroll-mt-24 rounded-3xl", "focus:outline-none")}
        >
          {selectedHotspot.id === "composer" ? (
            <SquareComposer
              topics={topics}
              defaultTopicId={selectedTopicId}
              onPublished={handlePublished}
            />
          ) : selectedHotspot.id === "perspective" ? (
            <PerspectiveFountain topics={topics} />
          ) : selectedHotspot.id === "journal" ? (
            <ReflectionJournal />
          ) : (
            <SquareHotspotPanel
              key={selectedHotspot.id}
              hotspot={selectedHotspot}
              onBrowseTopics={() => {
                handleHotspotSelect("discussion");
              }}
            />
          )}
        </section>
      )}

      {/* Discussion topics */}
      <section
        ref={topicsRef}
        tabIndex={-1}
        aria-labelledby="square-topics-heading"
        aria-busy={loading}
        className={cn(
          "scroll-mt-24 focus:outline-none",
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

        {!loading && !error && topics.length > 0 && (
          <button
            type="button"
            aria-pressed={selectedTopicId === null}
            onClick={() => {
              setSelectedTopicId(null);
            }}
            className={cn(
              "rounded-xl border px-4 py-2",
              "text-sm transition-colors",

              selectedTopicId === null
                ? "border-violet-300/40 bg-violet-300/10 text-violet-200"
                : "border-white/10 text-slate-400 hover:bg-white/5",
            )}
          >
            All topics
          </button>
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
              <SquareTopicCard
                key={topic.id}
                topic={topic}
                active={selectedTopicId === topic.id}
                onSelect={(topicId) => {
                  setSelectedTopicId(topicId);
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Successful publication */}
      {publishNotice && (
        <p
          role="status"
          className={cn(
            "rounded-xl border border-emerald-300/15",
            "bg-emerald-300/5 px-4 py-3",
            "text-sm text-emerald-200",
          )}
        >
          {publishNotice}
        </p>
      )}

      <SquareDiscussionBoard
        key={`${selectedTopicId ?? "all"}:${postRevision}`}
        topicId={selectedTopicId}
      />
    </motion.main>
  );
}
