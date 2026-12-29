import { useTranslation } from "@/i18n/translation";
import type { CSSProperties } from "react";
import { calculateLantern } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import { EmotionalLantern } from "@/components/lantern/EmotionalLantern";
import type { LakeStory, LakeSlot } from "@/types/lantern-lake";

interface FloatingLanternProps {
  story: LakeStory;
  slot: LakeSlot;
  index: number;
  onSelect: (story: LakeStory) => void;
  className?: string;
}

export function FloatingLantern({
  story,
  slot,
  index,
  onSelect,
  className,
}: FloatingLanternProps) {
  const { t: tr } = useTranslation();
  const lantern = calculateLantern(story.emotions);
  const { hex } = lantern.color;
  const depthProgress = Math.max(0, Math.min(1, (slot.y - 35) / 45));
  const depth = 0.76 + depthProgress * 0.32;
  const phase = story.id % 7;

  return (
    <button
      type="button"
      aria-label={tr("Read lantern {number}", { number: index + 1 })}
      onClick={() => onSelect(story)}
      style={
        {
          left: `${slot.x}%`,
          top: `${slot.y}%`,
          zIndex: Math.round(slot.y),

          "--lake-color": hex,
          "--lake-depth": depth,
          "--lake-phase": `${-phase * 0.55}s`,
          "--lake-duration": `${4.2 + phase * 0.3}s`,
        } as CSSProperties
      }
      className={cn(
        "floating-lantern-target group",
        "absolute cursor-pointer rounded-lg",
        "focus-visible:outline-2",
        "focus-visible:outline-offset-2",
        "focus-visible:outline-warm-light",
        className,
      )}
    >

      <span aria-hidden="true" className="lake-lantern-shadow" />

      <span aria-hidden="true" className="lake-lantern-reflection">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} />
        ))}
      </span>

      <span aria-hidden="true" className="lake-lantern-ripple" />

      <span aria-hidden="true" className="lake-lantern-visual">
        <EmotionalLantern
          emotions={story.emotions}
          size="lake"
          phase={phase}
          animated
        />
      </span>

      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute",
          "-top-6 left-1/2 -translate-x-1/2",
          "whitespace-nowrap rounded-md",
          "border border-white/10",
          "bg-midnight/90 px-2.5 py-1",
          "text-[10px] text-warm-light",
          "opacity-0 transition-opacity",
          "group-hover:opacity-100",
          "group-focus-visible:opacity-100",
          "motion-reduce:transition-none",
        )}
      >
        {tr("Read story")}
      </span>
    </button>
  );
}
