import { useTranslation } from "@/i18n/translation";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowUpRight } from "react-icons/fi";
import { CAFE_HOTSPOTS } from "@/constants/cafe-hotspots";
import { CafeHotspot } from "@/components/heartbreak-cafe/CafeHotspot";
import AmbientEffects from "@/components/common/AmbientEffects";
import { cn } from "@/utils/cn";
import type { CafeHotspotId } from "@/types/cafe-hotspot";

const cafeImage = `${import.meta.env.BASE_URL}assets/world/heartbreak-cafe.png`;

interface HeartbreakCafeSceneProps {
  activeHotspot?: CafeHotspotId | null;
  onHotspotSelect: (id: CafeHotspotId) => void;
  className?: string;
}

export function HeartbreakCafeScene({
  activeHotspot,
  onHotspotSelect,
  className,
}: HeartbreakCafeSceneProps) {
  const { t: tr, label: localize } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.5 }}
      className={cn("space-y-4", className)}
      aria-label={tr("Heartbreak Café environment")}
    >
      <div
        className={cn(
          "relative isolate overflow-hidden rounded-2xl",
          "border border-white/10 bg-slate-950",
          "shadow-2xl shadow-black/30",
        )}
      >
        <img
          src={cafeImage}
          alt={tr("A warm pixel art café with a story notebook, rainy window seat, letter desk, and memory shelf.")}
          width={1672}
          height={941}
          decoding="async"
          loading="eager"
          fetchPriority="high"
          draggable={false}
          className="block h-auto w-full select-none"
        />

        <AmbientEffects variant="dust" />

        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0",
            "bg-linear-to-t from-black/20 via-transparent to-transparent",
          )}
        />

        {CAFE_HOTSPOTS.map((hotspot) => (
          <CafeHotspot
            key={hotspot.id}
            hotspot={hotspot}
            active={activeHotspot === hotspot.id}
            onClick={() => onHotspotSelect(hotspot.id)}
          />
        ))}
      </div>

      <p className="text-center text-sm text-slate-400">
        {tr("Explore the café by interacting with the glowing objects.")}
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {CAFE_HOTSPOTS.map((hotspot) => {
          const Icon = hotspot.icon;
          const active = activeHotspot === hotspot.id;

          return (
            <motion.button
              key={hotspot.id}
              type="button"
              onClick={() => onHotspotSelect(hotspot.id)}
              whileHover={reduceMotion ? undefined : { y: -3 }}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-4",
                "text-left transition-colors",
                "focus-visible:outline-none focus-visible:ring-2",
                "focus-visible:ring-amber-200",
                active
                  ? "border-amber-300/40 bg-amber-300/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10",
              )}
            >
              <div
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center",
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
                  {localize(hotspot.description)}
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
