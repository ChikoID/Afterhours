import { FiBook, FiLoader, FiPlus, FiRefreshCw } from "react-icons/fi";

import { cn } from "@/utils/cn";
import { StoryCard } from "@/components/quiet-room/StoryCard";
import type { Story } from "@/types/story";

interface StoryJournalProps {
  stories: Story[];

  selectedId: number | null;

  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;

  disabled?: boolean;
  error?: string;

  onEdit: (story: Story) => void;
  onDelete: (storyId: number) => void;
  onLoadMore: () => void;
  onRetry: () => void;
  onNew: () => void;

  className?: string;
}

export function StoryJournal({
  stories,
  selectedId,
  loading,
  loadingMore,
  hasMore,
  disabled = false,
  error,
  onEdit,
  onDelete,
  onLoadMore,
  onRetry,
  onNew,
  className,
}: StoryJournalProps) {
  return (
    <aside
      className={cn(
        "rounded-3xl border border-white/10",
        "bg-[#1B1E32] p-5",
        className,
      )}
    >
      <header className="mb-5">
        <h2 className="flex items-center gap-2 font-semibold text-violet-100">
          <FiBook className="text-amber-200" />
          Personal journal
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Your saved private stories.
        </p>
      </header>

      {error && (
        <div className="mb-4 space-y-3">
          <p role="alert" className="text-sm text-rose-300">
            {error}
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={onRetry}
            className={cn(
              "flex items-center gap-2",
              "text-sm text-violet-300",
              "hover:text-violet-200",
              "disabled:opacity-50",
            )}
          >
            <FiRefreshCw />
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div
          role="status"
          className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400"
        >
          <FiLoader className="motion-safe:animate-spin" />
          Loading stories...
        </div>
      ) : stories.length === 0 && !error ? (
        <div className="space-y-4 rounded-2xl border border-dashed border-white/10 p-6 text-center">
          <FiBook size={32} className="mx-auto text-violet-300/60" />

          <p className="text-sm font-medium text-slate-300">
            Your journal is empty.
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={onNew}
            className={cn(
              "mx-auto flex items-center gap-2",
              "text-sm text-violet-300",
              "hover:text-violet-200",
              "disabled:opacity-50",
            )}
          >
            <FiPlus />
            Write your first story
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {stories.map((story) => (
            <StoryCard
              key={story.id}
              story={story}
              selected={selectedId === story.id}
              disabled={disabled}
              onEdit={() => onEdit(story)}
              onDelete={() => onDelete(story.id)}
            />
          ))}
        </div>
      )}

      {!loading && hasMore && (
        <button
          type="button"
          disabled={disabled || loadingMore}
          onClick={onLoadMore}
          className={cn(
            "mt-5 flex w-full items-center",
            "justify-center gap-2",
            "rounded-xl border border-white/10",
            "px-4 py-3 text-sm text-violet-300",
            "hover:bg-violet-400/5",
            "disabled:opacity-50",
          )}
        >
          {loadingMore && <FiLoader className="motion-safe:animate-spin" />}

          {loadingMore ? "Loading..." : "Load more stories"}
        </button>
      )}
    </aside>
  );
}
