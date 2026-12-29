import { useTranslation } from "@/i18n/translation";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { FiX, FiCoffee } from "react-icons/fi";
import { cn } from "@/utils/cn";
import StoryThemeBadge from "@/components/heartbreak-cafe/StoryThemeBadge";
import type { InteractiveStoryPreview } from "@/types/interactive-story";
import StateTransitionLab from "@/components/state-transition/StateTransitionLab";
import { StorySessionPanel } from "@/components/story-session/StorySessionPanel";
import type { CafeFocusRequest } from "@/types/cafe-hotspot";

interface StoryPreviewProps {
  story: InteractiveStoryPreview;
  focusRequest?: CafeFocusRequest | null;
  onClose: () => void;
  className?: string;
}

export default function StoryPreview({
  story,
  focusRequest,
  onClose,
  className,
}: StoryPreviewProps) {
  const { t: tr } = useTranslation();
  const [showStateLab, setShowStateLab] = useState(false);
  const openingRef = useRef<HTMLDivElement>(null);
  const stateLabRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!focusRequest) return;
    if (focusRequest.slug !== story.slug) return;

    const targets = {
      opening: openingRef.current,
      session: sessionRef.current,
      "state-lab": stateLabRef.current,
    };
    const target = targets[focusRequest.target];

    target?.focus({ preventScroll: true });
    target?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });

    if (focusRequest.target !== "state-lab") return;

    const frame = window.requestAnimationFrame(() => {
      setShowStateLab(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [focusRequest, story.slug, reduceMotion]);

  return (
    <section
      aria-labelledby="story-preview-title"
      className={cn(
        "ui-panel space-y-6",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <StoryThemeBadge theme={story.theme} />

          <h2
            id="story-preview-title"
            className="section-title"
          >
            {story.title}
          </h2>
        </div>

        <button
          type="button"
          aria-label={tr("Close story preview")}
          onClick={onClose}
          className={cn(
            "rounded-xl p-2 text-slate-400",
            "hover:bg-white/5 hover:text-slate-200",
          )}
        >
          <FiX size={20} />
        </button>
      </div>

      <div
        ref={openingRef}
        tabIndex={-1}
        className="scroll-mt-24 rounded-2xl border border-white/10 bg-slate-950/50 p-5 focus:outline-none"
      >
        <FiCoffee size={26} className="text-amber-200" aria-hidden="true" />

        <h3 className="mt-3 text-xl font-semibold text-slate-100">
          {story.opening.title}
        </h3>

        <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-300">
          {story.opening.narrative}
        </p>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-slate-300">{tr("Possible paths")}</h3>

        <ul className="space-y-2">
          {story.opening.choices.map((choice) => (
            <li
              key={choice.id}
              className={cn(
                "rounded-xl border p-3",
                "border-white/10",
                "text-sm text-slate-400",
              )}
            >
              {choice.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4">
        <div
          ref={stateLabRef}
          tabIndex={-1}
          className="mt-5 scroll-mt-24 focus:outline-none"
        >
          <button
            type="button"
            aria-expanded={showStateLab}
            onClick={() => setShowStateLab((previous) => !previous)}
            className={cn(
              "rounded-lg border px-4 py-2.5 text-sm",
              "transition-colors",
              showStateLab
                ? "border-violet-300/30 bg-violet-400/15 text-violet-200"
                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10",
            )}
          >
            {showStateLab
              ? tr("Hide State Transition Lab")
              : tr("Explore State Transition Lab")}
          </button>

          {showStateLab && (
            <StateTransitionLab
              key={story.slug}
              slug={story.slug}
              className="mt-4"
            />
          )}
        </div>

        <div
          ref={sessionRef}
          tabIndex={-1}
          className="scroll-mt-24 focus:outline-none"
        >
          <StorySessionPanel
            key={story.slug}
            slug={story.slug}
            className="mt-5"
          />
        </div>
      </div>
    </section>
  );
}
