import { useTranslation } from "@/i18n/translation";
import { cn } from "@/utils/cn";
import type { WorldHotspotLocation } from "@/features/world/world-map.config";

type WorldHotspotProps = {
  location: WorldHotspotLocation;

  selected?: boolean;

  onSelect: (id: string) => void;

  className?: string;
};

export default function WorldHotspot({
  location,
  selected = false,
  onSelect,
  className,
}: WorldHotspotProps) {
  const { t: tr } = useTranslation();
  const Icon = location.icon;

  return (
    <button
      type="button"
      aria-label={tr("Choose {name}", { name: location.name })}
      aria-pressed={selected}
      onClick={() => onSelect(location.id)}
      style={{
        left: `${location.position.x}%`,
        top: `${location.position.y}%`,
      }}
      className={cn(
        "group absolute",
        "-translate-x-1/2 -translate-y-1/2",
        "flex items-center justify-center",
        "transition-transform",
        "hover:scale-110",
        "focus-visible:scale-110",
        "motion-reduce:transition-none",
        "motion-reduce:hover:scale-100",
        "motion-reduce:focus-visible:scale-100",

        selected ? "z-20" : "z-10",

        className,
      )}
    >

      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute",
          "-inset-2 rounded-full",
          "border-2 transition-opacity",
          "motion-reduce:transition-none",

          selected
            ? "border-warm-light/70 opacity-100 motion-safe:animate-pulse"
            : "border-white/40 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
        )}
      />

      <span
        className={cn(
          "relative flex h-11 w-11 items-center",
          "justify-center rounded-full border-2",
          "bg-midnight/90 shadow-xl",
          "backdrop-blur-sm transition-colors",
          "sm:h-13 sm:w-13",

          selected
            ? "border-warm-light"
            : "border-white/30 group-hover:border-warm-light",
        )}
      >
        <Icon
          size={19}
          style={{
            color: location.color,
          }}
          aria-hidden="true"
        />
      </span>

      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute",
          "left-1/2 top-full mt-3",
          "-translate-x-1/2 whitespace-nowrap",
          "rounded-lg border border-white/10",
          "bg-midnight/95 px-3 py-2",
          "font-pixel text-sm text-warm-light",
          "hidden transition-opacity sm:block",
          "motion-reduce:transition-none",

          selected
            ? "opacity-100"
            : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
        )}
      >
        {location.name}
      </span>
    </button>
  );
}
