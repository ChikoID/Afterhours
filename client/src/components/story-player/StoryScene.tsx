import { useTranslation } from "@/i18n/translation";
import { useEffect, useRef } from "react";
import { FiBookOpen, FiSunrise } from "react-icons/fi";
import { TypewriterText } from "@/components/story-player/TypewriterText";
import { cn } from "@/utils/cn";
import type { StorySession } from "@/types/story-session";

interface StorySceneProps {
  scene: StorySession["currentNode"];
  stepCount: number;
  className?: string;
}

export function StoryScene({ scene, stepCount, className }: StorySceneProps) {
  const { t: tr } = useTranslation();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({
      preventScroll: true,
    });
  }, []);

  const Icon = scene.isEnding ? FiSunrise : FiBookOpen;

  return (
    <article
      className={cn(
        "space-y-5 rounded-2xl border p-5 sm:p-7",
        scene.isEnding
          ? "border-amber-300/20 bg-amber-300/5"
          : "border-white/10 bg-slate-950/40",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <Icon
          aria-hidden="true"
          className={cn(
            "size-4",
            scene.isEnding ? "text-amber-200" : "text-violet-300",
          )}
        />

        <span
          className={cn(
            "text-xs font-medium uppercase tracking-widest",
            scene.isEnding ? "text-amber-200" : "text-violet-300",
          )}
        >
          {scene.isEnding
            ? tr("Ending")
            : tr("Scene {number}", { number: String(stepCount + 1).padStart(2, "0") })}
        </span>
      </div>

      <h3
        ref={headingRef}
        tabIndex={-1}
        className={cn(
          "text-xl font-semibold tracking-tight",
          "text-amber-100 sm:text-2xl",
          "focus:outline-none",
        )}
      >
        {scene.title}
      </h3>

      <TypewriterText text={scene.narrative} speed={22} />
    </article>
  );
}
