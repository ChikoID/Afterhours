import { cn } from "@/utils/cn";

import type { WorldHotspotLocation } from "@/features/world/world-map.config";

type LocationSelectorProps = {
  locations: readonly WorldHotspotLocation[];

  selectedId: string;

  onSelect: (id: string) => void;

  className?: string;
};

export default function LocationSelector({
  locations,
  selectedId,
  onSelect,
  className,
}: LocationSelectorProps) {
  return (
    <div
      role="group"
      aria-label="Pilih lokasi dunia virtual"
      className={cn("grid grid-cols-2 gap-3", className)}
    >
      {locations.map((location) => {
        const Icon = location.icon;

        const selected = selectedId === location.id;

        return (
          <button
            key={location.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(location.id)}
            className={cn(
              "flex items-center gap-3",
              "rounded-xl border p-3",
              "text-left text-sm",
              "transition-colors",

              selected
                ? "border-lavender bg-lavender/10 text-starlight"
                : "border-white/10 bg-panel/60 text-starlight/60 hover:border-lavender/40",
            )}
          >
            <Icon
              size={17}
              style={{
                color: location.color,
              }}
              aria-hidden="true"
            />

            <span>{location.name}</span>
          </button>
        );
      })}
    </div>
  );
}
