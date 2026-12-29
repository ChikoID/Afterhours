import { useTranslation } from "@/i18n/translation";
import type { FocusEventHandler } from "react";
import { Link } from "react-router";
import { FaArrowRight } from "react-icons/fa6";
import type { WorldLocation } from "@/config/locations";
import { cn } from "@/utils/cn";

type LandingWorldCardProps = {
  location: WorldLocation;
  description: string;
  pinned?: boolean;
  onFocus?: FocusEventHandler<HTMLAnchorElement>;
  className?: string;
};

export default function LandingWorldCard({
  location,
  description,
  pinned = false,
  onFocus,
  className,
}: LandingWorldCardProps) {
  const { label: localize } = useTranslation();
  const Icon = location.icon;
  const image = `${import.meta.env.BASE_URL}assets/world/${location.id}.png`;

  return (
    <Link
      to={location.path}
      onFocus={onFocus}
      className={cn(
        "ui-interactive-card group",
        "relative flex h-full flex-col",
        "overflow-hidden rounded-3xl",
        "bg-panel",
        "focus-visible:outline-offset-[-4px]",
        className,
      )}
    >

      <div
        className={cn(
          "relative isolate overflow-hidden",
          pinned ? "h-[clamp(190px,36svh,350px)]" : "aspect-video",
        )}
      >
        <img
          src={image}
          alt={`Environment ${location.name}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
        />

        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-panel via-panel/10 to-transparent" />

        <div
          style={{ color: location.color }}
          className="absolute left-5 top-5 flex size-12 items-center justify-center rounded-2xl border border-white/15 bg-midnight/70 backdrop-blur-md"
        >
          <Icon size={21} aria-hidden="true" />
        </div>
      </div>

      <div className="flex flex-1 items-start justify-between gap-5 p-6 sm:p-7">
        <div>
          <h3
            style={{ color: location.color }}
            className="font-pixel text-3xl sm:text-4xl"
          >
            {location.name}
          </h3>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-starlight/70">
            {localize(description)}
          </p>
        </div>

        <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-warm-light transition-colors group-hover:bg-warm-light group-hover:text-midnight">
          <FaArrowRight size={15} aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}
