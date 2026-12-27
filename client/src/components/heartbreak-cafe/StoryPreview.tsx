import { useState } from "react";
import { FiX, FiCoffee, FiGrid } from "react-icons/fi";
import { cn } from "@/utils/cn";

import StoryThemeBadge from "@/components/heartbreak-cafe/StoryThemeBadge";
import type { InteractiveStoryPreview } from "@/types/interactive-story";
import StateTransitionLab from "@/components/state-transition/StateTransitionLab";
import StorySessionPanel from "@/components/story-session/StorySessionPanel";

interface StoryPreviewProps {
  story: InteractiveStoryPreview;
  onClose: () => void;
  className?: string;
}

export default function StoryPreview({
  story,
  onClose,
  className,
}: StoryPreviewProps) {
  const [showStateLab, setShowStateLab] = useState(false);

  return (
    <section
      aria-labelledby="story-preview-title"
      className={cn(
        "space-y-6 rounded-3xl p-6",
        "border border-rose-300/15",
        "bg-slate-900/70",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <StoryThemeBadge theme={story.theme} />

          <h2
            id="story-preview-title"
            className="text-2xl font-semibold text-rose-100"
          >
            {story.title}
          </h2>
        </div>

        <button
          type="button"
          aria-label="Close story preview"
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
        className={cn(
          "space-y-4 rounded-2xl p-5",
          "border border-white/10 bg-slate-950/50",
        )}
      >
        <FiCoffee size={26} className="text-amber-200" aria-hidden="true" />

        <h3 className="font-medium text-amber-100">{story.opening.title}</h3>

        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
          {story.opening.narrative}
        </p>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-slate-300">Possible paths</h3>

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
        <button
          type="button"
          aria-expanded={showStateLab}
          onClick={() => setShowStateLab((previous) => !previous)}
          className={cn(
            "inline-flex w-full items-center",
            "justify-center gap-2 px-4 py-3",
            "rounded-xl border border-violet-300/20",
            "bg-violet-400/10",
            "text-sm font-medium text-violet-200",
            "hover:bg-violet-400/20",
          )}
        >
          <FiGrid aria-hidden="true" />

          {showStateLab ? "Close State Lab" : "Explore State Matrix"}
        </button>

        <StorySessionPanel
          key={story.slug}
          slug={story.slug}
          className="mt-5"
        />

        {showStateLab && (
          <StateTransitionLab key={story.slug} slug={story.slug} />
        )}
      </div>
    </section>
  );
}
