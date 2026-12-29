import { useTranslation } from "@/i18n/translation";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowDown } from "react-icons/fi";
import { cn } from "@/utils/cn";
import type { SquareHotspotData } from "@/types/square-hotspot";

interface SquareHotspotPanelProps {
  hotspot: SquareHotspotData;

  onBrowseTopics: () => void;

  className?: string;
}

export function SquareHotspotPanel({
  hotspot,
  onBrowseTopics,
  className,
}: SquareHotspotPanelProps) {
  const { label: localize, t: tr } = useTranslation();
  const Icon = hotspot.icon;
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.25,
      }}
      className={cn(
        "space-y-5 rounded-3xl",
        "border border-violet-300/15",
        "bg-slate-900/60 p-5 sm:p-7",
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "flex size-14 shrink-0",
            "items-center justify-center",
            "rounded-2xl border border-white/10",
            "bg-white/5",
            hotspot.accent,
          )}
        >
          <Icon aria-hidden="true" className="size-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-violet-100">
            {hotspot.title}
          </h2>

          <p className="text-sm leading-relaxed text-slate-400">
            {localize(hotspot.description)}
          </p>
        </div>
      </div>

      <p className="text-sm text-slate-400">
        {tr("This feature is still being prepared. You can explore the Discussion Board in the meantime.")}
      </p>

      <button
        type="button"
        onClick={onBrowseTopics}
        className={cn(
          "inline-flex items-center gap-2",
          "rounded-xl border border-violet-300/20",
          "bg-violet-300/10 px-4 py-2.5",
          "text-sm text-violet-200",
          "transition-colors hover:bg-violet-300/20",
          "focus-visible:outline-none",
          "focus-visible:ring-2",
          "focus-visible:ring-violet-200",
        )}
      >
        {tr("Browse discussion topics")}
        <FiArrowDown aria-hidden="true" />
      </button>
    </motion.div>
  );
}
