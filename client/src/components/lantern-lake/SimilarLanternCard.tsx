import { motion } from "motion/react";
import { FiArrowUpRight } from "react-icons/fi";

import { cn } from "@/utils/cn";

import { EmotionalLantern } from "@/components/lantern/EmotionalLantern";
import SimilarityBadge from "@/components/lantern-lake/SimilarityBadge";

import type { DiscoveryMatch } from "@/types/lantern-lake";

interface SimilarLanternCardProps {
  story: DiscoveryMatch;
  onSelect: (story: DiscoveryMatch) => void;
  className?: string;
}

export default function SimilarLanternCard({
  story,
  onSelect,
  className,
}: SimilarLanternCardProps) {
  return (
    <motion.button
      type="button"
      onClick={() => onSelect(story)}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "group w-full rounded-2xl p-4",
        "border border-white/10 bg-slate-900/60",
        "text-left transition-colors",
        "hover:border-violet-300/30",
        "focus-visible:outline-2",
        "focus-visible:outline-violet-300",
        className,
      )}
    >
      <div className="flex items-center gap-4">
        <div className="shrink-0">
          <EmotionalLantern
            emotions={story.emotions}
            size="sm"
            animated={false}
          />
        </div>

        <div className="min-w-0 flex-1">
          <SimilarityBadge similarity={story.similarity} />

          <h3 className="mt-2 truncate font-medium text-slate-100">
            {story.title}
          </h3>

          <p className="mt-1 text-xs text-slate-400">Anonymous traveler</p>
        </div>

        <FiArrowUpRight
          className={cn(
            "shrink-0 text-slate-400",
            "group-hover:text-violet-200",
          )}
          aria-hidden="true"
        />
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-400">
        {story.content}
      </p>
    </motion.button>
  );
}
