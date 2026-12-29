import { useTranslation } from "@/i18n/translation";
import { motion, useReducedMotion } from "motion/react";
import { FiBookOpen, FiArrowUpRight } from "react-icons/fi";
import { cn } from "@/utils/cn";
import StoryThemeBadge from "@/components/heartbreak-cafe/StoryThemeBadge";
import type { InteractiveStory } from "@/types/interactive-story";

interface InteractiveStoryCardProps {
  story: InteractiveStory;
  selected?: boolean;
  onSelect: (slug: string) => void;
  className?: string;
}

export default function InteractiveStoryCard({
  story,
  selected = false,
  onSelect,
  className,
}: InteractiveStoryCardProps) {
  const { t: tr } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(story.slug)}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      className={cn(
        "ui-interactive-card group flex w-full flex-col gap-4",
        "p-5 text-left",
        selected
          ? "border-rose-300/30 bg-rose-300/10"
          : "border-white/10 bg-slate-900/60 hover:border-rose-300/20",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div
          className={cn(
            "flex h-12 w-12 items-center",
            "justify-center rounded-xl",
            "bg-rose-300/10 text-rose-200",
          )}
        >
          <FiBookOpen size={22} aria-hidden="true" />
        </div>

        <StoryThemeBadge theme={story.theme} />
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-medium text-slate-100">{story.title}</h3>

        <p className="text-sm leading-relaxed text-slate-400">
          {story.description}
        </p>
      </div>

      <div className="flex items-center gap-2 text-sm text-rose-200">
        {tr("Read preview")}
        <FiArrowUpRight aria-hidden="true" />
      </div>
    </motion.button>
  );
}
