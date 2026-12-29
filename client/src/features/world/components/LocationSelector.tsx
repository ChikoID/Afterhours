import { useTranslation } from "@/i18n/translation";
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
  const { t: tr } = useTranslation();
  return (
    <div
      role="group"
      aria-label={tr("Pilih lokasi dunia virtual")}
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
              "flex min-h-14 min-w-0 items-center gap-2",
              "rounded-xl border p-3 text-left text-sm",
              "transition-colors",

              selected
                ? "border-lavender bg-lavender/10 text-starlight"
                : "border-white/10 bg-panel/60 text-starlight/70 hover:border-lavender/40",
            )}
          >
            <Icon
              size={17}
              className="shrink-0"
              style={{
                color: location.color,
              }}
              aria-hidden="true"
            />

            <span className="min-w-0 wrap-break-word leading-snug">
              {location.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
