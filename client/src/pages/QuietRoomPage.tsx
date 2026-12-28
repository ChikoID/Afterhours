import { useRef } from "react";

import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheckCircle,
  FiHome,
  FiMoon,
} from "react-icons/fi";

import { cn } from "@/utils/cn";
import { useQuietRoom } from "@/hooks/useQuietRoom";
import { QuietRoomScene } from "@/components/quiet-room/QuietRoomScene";
import { StoryEditor } from "@/components/quiet-room/StoryEditor";
import { StoryJournal } from "@/components/quiet-room/StoryJournal";
import ReleaseLanternButton from "@/components/quiet-room/ReleaseLanternButton";
import QuietRoomCollections from "@/components/quiet-room/QuietRoomCollections";
import { PERSONAL_ROOM_IMAGE } from "@/config/personalRoomAssets";

export default function QuietRoomPage() {
  const room = useQuietRoom();
  const reduceMotion = useReducedMotion();
  const editorRef = useRef<HTMLDivElement>(null);
  const journalRef = useRef<HTMLDivElement>(null);

  function focusPanel(element: HTMLDivElement | null) {
    if (!element) return;

    element.focus({
      preventScroll: true,
    });

    element.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",

      block: "start",
    });
  }

  function handleNewStory() {
    if (room.startNew()) {
      focusPanel(editorRef.current);
    }
  }

  return (
    <motion.main
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className={cn("mx-auto max-w-7xl", "space-y-8 px-5 py-8 sm:px-8")}
    >
      <Link
        to="/world"
        onClick={(event) => {
          if (room.isBusy || !room.confirmDiscard()) {
            event.preventDefault();
          }
        }}
        className={cn(
          "inline-flex items-center gap-2",
          "text-sm text-slate-400",
          "transition-colors hover:text-violet-300",
        )}
      >
        <FiArrowLeft />
        Back to the world
      </Link>

      <header>
        <div className="mb-3 flex items-center gap-2 text-xs text-amber-200">
          <FiMoon />
          AFTERHOURS
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-violet-100 sm:text-5xl">
          The Quiet Room
        </h1>

        <p className="mt-3 max-w-xl leading-relaxed text-slate-400">
          Take your time. Write down what's on your mind, or revisit something
          you have saved.
        </p>
      </header>

      <QuietRoomScene
        disabled={room.isBusy}
        onWrite={() => focusPanel(editorRef.current)}
        onOpenJournal={() => focusPanel(journalRef.current)}
      />

      <Link
        to="/world/quiet-room/sanctuary"
        onClick={(event) => {
          if (room.isBusy || !room.confirmDiscard()) event.preventDefault();
        }}
        className={cn(
          "group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-panel/60",
          "transition-colors hover:border-warm-light/50 sm:flex-row sm:items-center",
        )}
      >
        <img
          src={PERSONAL_ROOM_IMAGE}
          alt=""
          className="aspect-video w-full object-cover sm:w-1/3"
        />
        <div className="flex flex-1 items-center justify-between gap-4 p-5">
          <div>
            <span className="inline-flex items-center gap-2 text-xs text-warm-light">
              <FiHome /> Personal room
            </span>
            <h2 className="mt-2 font-pixel text-2xl text-violet-100">
              My Sanctuary
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Arrange your decorations and make a space of your own.
            </p>
          </div>
          <FiArrowRight className="shrink-0 text-warm-light transition-transform group-hover:translate-x-1" />
        </div>
      </Link>

      {room.success && (
        <div
          role="status"
          className={cn(
            "flex items-center gap-3",
            "rounded-xl border border-emerald-400/20",
            "bg-emerald-400/10 p-4",
            "text-sm text-emerald-300",
          )}
        >
          <FiCheckCircle className="shrink-0" />

          {room.success}
        </div>
      )}

      <div
        className={cn(
          "grid items-start gap-6",
          "lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]",
        )}
      >
        <div
          ref={editorRef}
          tabIndex={-1}
          aria-label="Story editor"
          className="min-w-0 scroll-mt-24 outline-none"
        >
          <StoryEditor
            value={room.draft}
            editing={room.draft.id !== null}
            dirty={room.isDirty}
            canSave={room.canSave}
            saving={room.saving}
            disabled={room.isBusy}
            error={room.error}
            onChange={room.updateDraft}
            onSave={() => void room.saveStory()}
            onNew={handleNewStory}
          />
          <div
            className={cn(
              "mt-4 flex flex-col gap-3",
              "rounded-2xl border border-white/10",
              "bg-slate-900/60 p-4",
            )}
          >
            <div>
              <h3 className="font-medium text-amber-100">Ready to let go?</h3>

              <p className="mt-1 text-sm text-slate-400">
                Release your saved story anonymously into Lantern Lake.
              </p>
            </div>

            <ReleaseLanternButton
              disabled={!room.canRelease}
              publishing={room.publishing}
              onRelease={room.releaseStory}
              className="w-full"
            />

            {!room.canRelease && !room.publishing && (
              <p className="text-xs text-slate-400">
                Save your story before releasing your lantern.
              </p>
            )}
          </div>
        </div>

        <div
          ref={journalRef}
          tabIndex={-1}
          aria-label="Saved stories"
          className="min-w-0 scroll-mt-24 outline-none"
        >
          <StoryJournal
            stories={room.stories}
            selectedId={room.draft.id}
            loading={room.loading}
            loadingMore={room.loadingMore}
            hasMore={room.nextCursor !== null}
            disabled={room.isBusy}
            error={room.journalError}
            onEdit={(story) => {
              if (room.openStory(story)) {
                focusPanel(editorRef.current);
              }
            }}
            onDelete={(storyId) => void room.removeStory(storyId)}
            onLoadMore={() => void room.loadMoreStories()}
            onRetry={room.reloadJournal}
            onNew={handleNewStory}
          />
        </div>

        <QuietRoomCollections className="mt-10" />
      </div>
    </motion.main>
  );
}
