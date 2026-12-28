import { cn } from "@/utils/cn";

import {
  WORLD_MAP_IMAGE,
  type WorldHotspotLocation,
} from "@/features/world/world-map.config";
import WorldHotspot from "@/features/world/components/WorldHotspot";
import AmbientEffects from "@/components/common/AmbientEffects";

type WorldMapProps = {
  locations: readonly WorldHotspotLocation[];

  selectedId: string;

  onSelect: (id: string) => void;

  className?: string;
};

export default function WorldMap({
  locations,
  selectedId,
  onSelect,
  className,
}: WorldMapProps) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden",
        "rounded-2xl border border-white/10",
        "bg-midnight shadow-xl",
        className,
      )}
    >
      {/* World environment */}
      <img
        src={WORLD_MAP_IMAGE}
        alt="Peta desa AFTERHOURS dengan kamar pribadi, danau lentera, kafe, dan alun-alun"
        decoding="async"
        loading="eager"
        fetchPriority="high"
        draggable={false}
        className="block h-auto w-full select-none"
      />

      <AmbientEffects variant="rain" />
      <AmbientEffects variant="fireflies" />

      {/* Ambient darkness */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-midnight/10"
      />

      {/* Ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-[21%] top-[69%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-warm-light/10 blur-2xl motion-safe:animate-pulse" />

        <div className="absolute left-[80%] top-[28%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-warm-light/10 blur-2xl motion-safe:animate-pulse" />
      </div>

      {/* Interactive locations */}
      {locations.map((location) => (
        <WorldHotspot
          key={location.id}
          location={location}
          selected={selectedId === location.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
