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
  const lantern = calculateLantern(story.emotions);

  const color = lantern.color.hex;

  return (
    <button
      type="button"
      aria-label={`Read lantern ${index + 1}`}
      title="Read story"
      onClick={() => onSelect(story)}
      style={{
        left: `${slot.x}%`,

        top: `${slot.y}%`,

        zIndex: Math.round(slot.y),
      }}
      className={cn(
        "floating-lantern-target group",
        "absolute flex items-center justify-center",
        "-translate-x-1/2 -translate-y-1/2",
        "cursor-pointer rounded-xl",
        "focus-visible:outline-2",
        "focus-visible:outline-offset-2",
        "focus-visible:outline-violet-300",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "lake-lantern-reflection",
          "motion-reduce:animate-none",
        )}
        style={{
          backgroundColor: color,
          animationDelay: `${index * 0.3}s`,
        }}
      />

      <span
        aria-hidden="true"
        className={cn("lake-lantern-ripple", "motion-reduce:animate-none")}
        style={{
          color,
          animationDelay: `${index * 0.45}s`,
        }}
      />

      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative",
          "scale-[0.55] sm:scale-75 lg:scale-100",
          "motion-safe:transition-transform",
          "motion-safe:group-hover:-translate-y-1",
        )}
      >
        <EmotionalLantern emotions={story.emotions} size="sm" animated />
      </span>

      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute",
          "-bottom-5 left-1/2",
          "-translate-x-1/2 whitespace-nowrap",
          "rounded-md bg-[#111426]/90",
          "px-2 py-1 text-[10px]",
          "text-violet-100 opacity-0",
          "transition-opacity",
          "motion-reduce:transition-none",
          "group-hover:opacity-100",
          "group-focus-visible:opacity-100",
        )}
      >
        Read story
      </span>
    </button>
  );
}
