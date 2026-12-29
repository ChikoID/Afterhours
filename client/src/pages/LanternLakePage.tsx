import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import {
  FiArrowLeft,
  FiChevronLeft,
  FiChevronRight,
  FiFeather,
} from "react-icons/fi";
import { cn } from "@/utils/cn";
import type { EmotionVector } from "@afterhours/matrix";
import EmptyState from "@/components/ui/EmptyState";
import { useLanternLake } from "@/hooks/useLanternLake";
import { LanternLakeScene } from "@/components/lantern-lake/LanternLakeScene";
import { LanternStoryDialog } from "@/components/lantern-lake/LanternStoryDialog";
import RealtimeStatus from "@/components/lantern-lake/RealtimeStatus";
import MyReleasedLanterns from "@/components/lantern-lake/MyReleasedLanterns";
import EmotionalDiscoveryPanel from "@/components/lantern-lake/EmotionalDiscoveryPanel";
import { EmotionalLantern } from "@/components/lantern/EmotionalLantern";
import type { LakeStory } from "@/types/lantern-lake";

const paginationButtonClassName = cn(
  "inline-flex items-center gap-2",
  "rounded-xl border border-white/10",
  "px-4 py-2.5 text-sm",
  "text-violet-200 transition-colors",
  "hover:bg-violet-400/10",
  "disabled:cursor-not-allowed",
  "disabled:opacity-30",
);

export default function LanternLakePage() {
  const lake = useLanternLake();
  const [discoverySource, setDiscoverySource] = useState<{
    version: number;
    emotions?: EmotionVector;
    excludeId: number | null;
  }>({
    version: 0,
    emotions: undefined,
    excludeId: null,
  });
  const reduceMotion = useReducedMotion();

  function discoverSimilar(story: LakeStory) {
    lake.closeStory();

    setDiscoverySource((previous) => ({
      version: previous.version + 1,
      emotions: [...story.emotions] as EmotionVector,
      excludeId: story.id,
    }));

    document.getElementById("emotional-discovery")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-w-0 space-y-6"
    >
      <Link
        to="/world"
        className={cn(
          "inline-flex items-center gap-2",
          "text-sm text-slate-400",
          "hover:text-violet-300",
          "transition-colors",
        )}
      >
        <FiArrowLeft />
        Back to the world
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="page-title">Lantern Lake</h1>

          <div className="flex flex-wrap items-center gap-3">
            <RealtimeStatus connected={lake.realtime} />

            <Link
              to="/world/quiet-room"
              className={cn(
                "inline-flex items-center gap-2",
                "rounded-xl border border-amber-300/20",
                "bg-amber-300/5 px-4 py-2",
                "text-sm text-amber-200",
                "hover:bg-amber-300/10",
              )}
            >
              <FiFeather />
              Write a story
            </Link>
          </div>
        </div>

        <p className="max-w-xl leading-relaxed text-slate-400">
          Every lantern carries a story. Choose one to discover a moment someone
          has shared.
        </p>
      </header>

      {lake.loading && lake.totalStories === 0 && (
        <p role="status" className="text-sm text-slate-400">
          Loading lanterns...
        </p>
      )}

      {lake.error && (
        <div
          role="alert"
          className={cn(
            "flex items-center justify-between gap-3",
            "rounded-xl border border-rose-300/20",
            "bg-rose-400/10 p-4 text-sm text-rose-200",
          )}
        >
          <span>{lake.error}</span>

          <button
            type="button"
            onClick={lake.refresh}
            className="shrink-0 underline"
          >
            Retry
          </button>
        </div>
      )}

      <LanternLakeScene
        stories={lake.visibleStories}
        onSelectStory={lake.openStory}
      />

      {!lake.loading && !lake.error && lake.totalStories === 0 && (
        <EmptyState
          title="A quiet night."
          description="No lanterns are floating yet."
        />
      )}

      {lake.visibleStories.length > 0 && (
        <section aria-label="Choose a lantern" className="space-y-4">
          <div>
            <h2 className="font-pixel text-2xl text-warm-light">
              Stories on the lake
            </h2>

            <p className="mt-1 text-sm text-starlight/50">
              Every light holds a different story.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {lake.visibleStories.map((story, index) => (
              <button
                key={story.id}
                type="button"
                onClick={() => lake.openStory(story)}
                className={cn(
                  "group relative flex min-w-0 flex-col",
                  "items-center justify-center gap-1",
                  "rounded-2xl border border-white/10",
                  "bg-panel/60 px-3 pb-4 pt-2",
                  "transition-colors",
                  "hover:border-warm-light/30",
                  "hover:bg-panel",
                  "focus-visible:outline-2",
                  "focus-visible:outline-warm-light",
                )}
              >
                <EmotionalLantern
                  emotions={story.emotions}
                  size="sm"
                  animated={false}
                  className="transition-transform motion-safe:group-hover:-translate-y-1"
                />

                <span className="text-sm font-medium text-starlight/80">
                  Lantern {index + 1}
                </span>

                <span className="text-xs text-starlight/40">Read story</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <div
        className={cn(
          "flex flex-wrap items-center",
          "justify-between gap-4",
          "rounded-2xl border border-white/10",
          "bg-[#1B1E32] p-4",
        )}
      >
        <button
          type="button"
          disabled={!lake.hasPrevious}
          onClick={lake.previousPage}
          className={paginationButtonClassName}
        >
          <FiChevronLeft />
          Previous
        </button>

        <div className="text-center">
          <p className="text-sm text-slate-300">
            {lake.currentPage + 1}
            {" / "}
            {lake.pageCount}
          </p>

          <p role="status" className="mt-1 text-xs text-slate-500">
            {lake.visibleStories.length}
            {" of "}
            {lake.totalStories}
            {" lanterns"}
          </p>
        </div>

        <button
          type="button"
          disabled={!lake.hasNext}
          onClick={lake.nextPage}
          className={paginationButtonClassName}
        >
          Next
          <FiChevronRight />
        </button>
      </div>

      {lake.selectedStory && (
        <LanternStoryDialog
          story={lake.selectedStory}
          onClose={lake.closeStory}
          onReported={() => {
            lake.closeStory();
            lake.refresh();
          }}
          onDiscoverSimilar={discoverSimilar}
        />
      )}

      <EmotionalDiscoveryPanel
        key={discoverySource.version}
        refreshKey={lake.revision}
        initialEmotions={discoverySource.emotions}
        excludeId={discoverySource.excludeId}
        onChanged={lake.refresh}
        onDiscoverSimilar={discoverSimilar}
        className="mt-8"
      />

      <MyReleasedLanterns
        refreshKey={lake.revision}
        onChanged={lake.refresh}
        className="mt-8"
      />
    </motion.section>
  );
}
