import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/utils/cn";

import type { SquareHotspotData } from "@/types/square-hotspot";

interface SquareHotspotProps {
  hotspot: SquareHotspotData;
  active?: boolean;
  onClick: () => void;
  className?: string;
}

export function SquareHotspot({
  hotspot,
  active = false,
  onClick,
  className,
}: SquareHotspotProps) {
  const Icon = hotspot.icon;

  const reduceMotion = useReducedMotion();

  return (
    <div
      className={cn(
        "absolute z-10",
        "-translate-x-1/2 -translate-y-1/2",
        "hover:z-20 focus-within:z-20",
        className,
      )}
      style={{
        left: `${hotspot.x}%`,
        top: `${hotspot.y}%`,
      }}
    >
      <motion.button
        type="button"
        aria-label={hotspot.title}
        aria-pressed={active}
        onClick={onClick}
        whileHover={reduceMotion ? undefined : { scale: 1.12 }}
        whileTap={reduceMotion ? undefined : { scale: 0.94 }}
        className={cn(
          "group relative flex size-9",
          "items-center justify-center",
          "rounded-full border backdrop-blur-md",
          "transition-colors duration-300",
          "focus-visible:outline-none",
          "focus-visible:ring-2",
          "focus-visible:ring-violet-200",
          "sm:size-12",
          "shadow-[0_0_22px_rgba(196,181,253,0.25)]",

          active
            ? "border-violet-200 bg-violet-950/90 ring-2 ring-violet-300/40"
            : "border-white/40 bg-slate-950/85 hover:border-violet-200",
        )}
      >
        {!reduceMotion && (
          <motion.span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0",
              "rounded-full border border-violet-200/50",
            )}
            animate={{
              scale: [1, 1.45],
              opacity: [0.7, 0],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
        )}

        <Icon
          aria-hidden="true"
          className={cn("size-4 sm:size-5", hotspot.accent)}
        />

        {/* Hover tooltip */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute bottom-full",
            "mb-3 hidden whitespace-nowrap",
            "rounded-lg border border-white/10",
            "bg-slate-950/95 px-3 py-2",
            "text-xs text-violet-100 shadow-lg",
            "sm:group-hover:block",
            "sm:group-focus-visible:block",
          )}
        >
          {hotspot.title}
        </span>
      </motion.button>
    </div>
  );
}
