import { useTranslation } from "@/i18n/translation";
import { motion, useReducedMotion } from "motion/react";
import { FiEdit3, FiLock, FiTrash2 } from "react-icons/fi";
import { cn } from "@/utils/cn";
import type { Story } from "@/types/story";
import { EmotionalLantern } from "@/components/lantern/EmotionalLantern";

interface StoryCardProps {
  story: Story;

  selected?: boolean;
  disabled?: boolean;

  onEdit: () => void;
  onDelete: () => void;

  className?: string;
}

function formatStoryDate(value: string, language: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function StoryCard({
  story,
  selected = false,
  disabled = false,
  onEdit,
  onDelete,
  className,
}: StoryCardProps) {
  const { t: tr, language, label: localize } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      layout={!reduceMotion}
      className={cn(
        "min-w-0 space-y-3",
        "rounded-2xl border p-4",
        "transition-colors",
        selected
          ? "border-violet-400/50 bg-violet-400/10"
          : "border-white/10 bg-[#15182A]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs text-emerald-300">
          <FiLock size={12} />
          {tr("Private")}
        </span>

        <time dateTime={story.createdAt} className="text-xs text-slate-500">
          {localize(formatStoryDate(story.createdAt, language))}
        </time>
      </div>

      <div className="flex items-center gap-3">
        <EmotionalLantern
          emotions={story.emotions}
          size="sm"
          animated={false}
        />

        <div className="min-w-0 flex-1">
          <h3 className="truncate font-medium text-violet-100">
            {story.title}
          </h3>

          <p className="mt-1 line-clamp-2 wrap-break-word    text-sm leading-relaxed text-slate-400">
            {story.content}
          </p>
        </div>
      </div>

      <footer className="flex items-center justify-end gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={onEdit}
          className={cn(
            "inline-flex items-center gap-2",
            "rounded-lg px-3 py-2",
            "text-xs text-violet-300",
            "hover:bg-violet-400/10",
            "disabled:opacity-50",
          )}
        >
          <FiEdit3 />
          {tr("Edit")}
        </button>

        <button
          type="button"
          disabled={disabled}
          aria-label={tr("Delete {title}", { title: story.title })}
          onClick={onDelete}
          className={cn(
            "rounded-lg p-2",
            "text-slate-500",
            "hover:bg-rose-400/10",
            "hover:text-rose-300",
            "disabled:opacity-50",
          )}
        >
          <FiTrash2 size={15} />
        </button>
      </footer>
    </motion.article>
  );
}
