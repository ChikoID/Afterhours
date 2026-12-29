import { useTranslation } from "@/i18n/translation";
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
  const { t: tr, label: localize } = useTranslation();
  return (
    <aside
      className={cn(
        "ui-panel",
        className,
      )}
    >
      <header className="mb-5">
        <h2 className="section-title flex items-center gap-2">
          <FiBook className="text-amber-200" />
          {tr("Personal journal")}
        </h2>

        <p className="section-description">
          {tr("Your saved private stories.")}
        </p>
      </header>

      {error && (
        <div className="mb-4 space-y-3">
          <p role="alert" className="text-sm text-rose-300">
            {localize(error)}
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
            {tr("Try again")}
          </button>
        </div>
      )}

      {loading ? (
        <div
          role="status"
          className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400"
        >
          <FiLoader className="motion-safe:animate-spin" />
          {tr("Loading stories...")}
        </div>
      ) : stories.length === 0 && !error ? (
        <div className="space-y-4 rounded-2xl border border-dashed border-white/10 p-6 text-center">
          <FiBook size={32} className="mx-auto text-violet-300/60" />

          <p className="text-sm font-medium text-slate-300">
            {tr("Your journal is empty.")}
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
            {tr("Write your first story")}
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

          {loadingMore ? tr("Loading...") : tr("Load more stories")}
        </button>
      )}
    </aside>
  );
}
