import { motion, useReducedMotion } from "motion/react";

import { FiArrowUpRight } from "react-icons/fi";

import { cn } from "@/utils/cn";

import { SQUARE_HOTSPOTS } from "@/constants/square-hotspots";

import { SquareHotspot } from "@/components/midnight-square/SquareHotspot";
import AmbientEffects from "@/components/common/AmbientEffects";

import type { SquareHotspotId } from "@/types/square-hotspot";

const squareImage = `${import.meta.env.BASE_URL}assets/world/midnight-square.png`;

interface MidnightSquareSceneProps {
  activeHotspot?: SquareHotspotId | null;

  onHotspotSelect: (id: SquareHotspotId) => void;

  className?: string;
}

export function MidnightSquareScene({
  activeHotspot,
  onHotspotSelect,
  className,
}: MidnightSquareSceneProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.5,
      }}
      className={cn("space-y-4", className)}
      aria-label="Midnight Square environment"
    >
      {/* Virtual environment */}
      <div
        className={cn(
          "relative isolate overflow-hidden",
          "rounded-2xl border border-white/10",
          "bg-slate-950",
          "shadow-2xl shadow-black/30",
        )}
      >
        <img
          src={squareImage}
          alt="A moonlit pixel art town square with a wooden discussion board, microphone stage, stone fountain, and journal beside a bench."
          width={1672}
          height={941}
          decoding="async"
          loading="eager"
          fetchPriority="high"
          draggable={false}
          className={cn("block h-auto w-full", "select-none")}
        />

        <AmbientEffects variant="fireflies" />

        {/* Lighting overlay */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0",
            "bg-linear-to-t from-black/20",
            "via-transparent to-transparent",
          )}
        />

        {/* Interactive objects */}
        {SQUARE_HOTSPOTS.map((hotspot) => (
          <SquareHotspot
            key={hotspot.id}
            hotspot={hotspot}
            active={activeHotspot === hotspot.id}
            onClick={() => {
              onHotspotSelect(hotspot.id);
            }}
          />
        ))}
      </div>

      <p className="text-center text-sm text-slate-400">
        Explore the square by interacting with the glowing objects.
      </p>

      {/* Accessible hotspot navigation */}
      <div
        className={cn(
          "grid grid-cols-1 gap-3",
          "sm:grid-cols-2 xl:grid-cols-4",
        )}
      >
        {SQUARE_HOTSPOTS.map((hotspot) => {
          const Icon = hotspot.icon;

          const active = activeHotspot === hotspot.id;

          return (
            <motion.button
              key={hotspot.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                onHotspotSelect(hotspot.id);
              }}
              whileHover={reduceMotion ? undefined : { y: -3 }}
              className={cn(
                "flex items-start gap-3",
                "rounded-xl border p-4",
                "text-left transition-colors",
                "focus-visible:outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-violet-200",

                active
                  ? "border-violet-300/40 bg-violet-300/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10",
              )}
            >
              <div
                className={cn(
                  "flex size-10 shrink-0",
                  "items-center justify-center",
                  "rounded-lg bg-white/5",
                  hotspot.accent,
                )}
              >
                <Icon aria-hidden="true" className="size-5" />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-medium text-slate-100">
                  {hotspot.title}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {hotspot.description}
                </p>
              </div>

              <FiArrowUpRight
                aria-hidden="true"
                className="mt-1 shrink-0 text-slate-500"
              />
            </motion.button>
          );
        })}
      </div>
    </motion.section>
  );
}
