import { useTranslation } from "@/i18n/translation";
import { motion, useReducedMotion } from "motion/react";
import type { IconType } from "react-icons";
import { cn } from "@/utils/cn";
import type { RoomHotspotConfig } from "@/config/quietRoomHotspots";

interface RoomHotspotProps {
  hotspot: RoomHotspotConfig;

  icon: IconType;

  onClick: () => void;

  disabled?: boolean;
  debug?: boolean;
  className?: string;
}

const variants = {
  lavender: {
    area: cn(
      "hover:border-violet-300/70",
      "hover:bg-violet-300/10",
      "focus-visible:border-violet-300",
    ),

    marker: cn(
      "border-violet-300/50",
      "bg-[#29243E]/95",
      "text-violet-100",
      "shadow-[0_0_20px_#b8a0ff40]",
    ),
  },

  amber: {
    area: cn(
      "hover:border-amber-300/70",
      "hover:bg-amber-300/10",
      "focus-visible:border-amber-300",
    ),

    marker: cn(
      "border-amber-300/50",
      "bg-[#45332C]/95",
      "text-amber-100",
      "shadow-[0_0_20px_#f1ce9140]",
    ),
  },
};

export function RoomHotspot({
  hotspot,
  icon: Icon,
  onClick,
  disabled = false,
  debug = false,
  className,
}: RoomHotspotProps) {
  const { label: localize } = useTranslation();
  const reduceMotion = useReducedMotion();
  const variant = variants[hotspot.variant];

  return (
    <button
      type="button"
      aria-label={localize(hotspot.label)}
      title={localize(hotspot.label)}
      disabled={disabled}
      onClick={onClick}
      style={{
        left: `${hotspot.x}%`,
        top: `${hotspot.y}%`,
        width: `${hotspot.width}%`,
        height: `${hotspot.height}%`,
      }}
      className={cn(
        "group absolute z-20",
        "rounded-xl border-2 border-transparent",
        "cursor-pointer transition-colors duration-300",
        "motion-reduce:transition-none",
        "focus-visible:outline-none",
        "disabled:cursor-not-allowed",
        "disabled:opacity-50",
        !disabled && variant.area,
        debug && "border-dashed border-rose-400 bg-rose-400/10",
        className,
      )}
    >
      <span
        className={cn(
          "pointer-events-none absolute",
          "left-1/2 -translate-x-1/2",
          "-translate-y-1/2",
        )}
        style={{
          top: `${hotspot.markerY}%`,
        }}
      >
        <motion.span
          initial={false}
          animate={reduceMotion || disabled ? { y: 0 } : { y: [0, -4, 0] }}
          transition={{
            duration: 3,
            repeat: reduceMotion || disabled ? 0 : Infinity,
            ease: "easeInOut",
          }}
          className={cn(
            "flex w-max items-center gap-2",
            "rounded-xl border p-2 sm:px-3",
            "text-xs font-medium",
            "backdrop-blur-sm",
            "transition-transform",
            "group-hover:scale-105",
            "motion-reduce:transition-none",
            "motion-reduce:group-hover:scale-100",
            variant.marker,
          )}
        >
          <Icon size={17} aria-hidden="true" />

          <span className="hidden sm:inline">{localize(hotspot.label)}</span>
        </motion.span>
      </span>
    </button>
  );
}
