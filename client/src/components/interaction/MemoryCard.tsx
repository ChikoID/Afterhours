import { useTranslation } from "@/i18n/translation";
import { FiBookmark, FiTrash2, FiBookOpen } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { EmotionalLantern } from "@/components/lantern/EmotionalLantern";
import type { PersonalMemory } from "@/types/interaction";
import type { LakeStory } from "@/types/lantern-lake";

interface MemoryCardProps {
  memory: PersonalMemory;
  disabled?: boolean;
  onOpen: (story: LakeStory) => void;
  onRemove: (storyId: number) => void;
  className?: string;
}

export default function MemoryCard({
  memory,
  disabled = false,
  onOpen,
  onRemove,
  className,
}: MemoryCardProps) {
  const { t: tr } = useTranslation();
  const story = memory.story;

  return (
    <article
      className={cn(
        "space-y-3 rounded-2xl p-4",
        "border border-white/10 bg-slate-950/30",
        className,
      )}
    >
      <div className="flex items-center gap-4">
        {story ? (
          <EmotionalLantern
            emotions={story.emotions}
            size="sm"
            animated={false}
          />
        ) : (
          <div className="rounded-xl bg-white/5 p-4">
            <FiBookmark className="text-slate-500" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="truncate font-medium text-slate-200">
            {story?.title ?? tr("Unavailable lantern")}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            {story ? tr("Anonymous traveler") : tr("This story is no longer public.")}
          </p>
        </div>
      </div>

      {story && (
        <p className="line-clamp-2 text-sm text-slate-400">{story.content}</p>
      )}

      <div className="flex flex-wrap gap-2">
        {story && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onOpen(story)}
            className={cn(
              "inline-flex flex-1 items-center",
              "justify-center gap-2 rounded-lg",
              "bg-violet-400/10 px-3 py-2",
              "text-xs text-violet-200",
              "hover:bg-violet-400/20",
              "disabled:opacity-50",
            )}
          >
            <FiBookOpen />
            {tr("Read memory")}
          </button>
        )}

        <button
          type="button"
          disabled={disabled}
          onClick={() => onRemove(memory.storyId)}
          className={cn(
            "inline-flex items-center gap-2",
            "rounded-lg border border-white/10",
            "px-3 py-2 text-xs text-slate-400",
            "hover:text-rose-300",
            "disabled:opacity-50",
          )}
        >
          <FiTrash2 />
          {tr("Remove")}
        </button>
      </div>
    </article>
  );
}
