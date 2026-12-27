import {
  FiBookOpen,
  FiHeart,
  FiSun,
  FiCompass,
  FiCoffee,
  FiMessageSquare,
} from "react-icons/fi";

import type { IconType } from "react-icons";

import { cn } from "@/utils/cn";

import type { SquareTopic } from "@/types/square";

interface TopicAppearance {
  icon: IconType;
  color: string;
}

const TOPIC_APPEARANCE: Record<string, TopicAppearance> = {
  "campus-life": {
    icon: FiBookOpen,
    color: "border-violet-300/20 bg-violet-300/10 text-violet-200",
  },

  relationships: {
    icon: FiHeart,
    color: "border-rose-300/20 bg-rose-300/10 text-rose-200",
  },

  "mental-wellbeing": {
    icon: FiSun,
    color: "border-emerald-300/20 bg-emerald-300/10 text-emerald-200",
  },

  "future-and-dreams": {
    icon: FiCompass,
    color: "border-amber-300/20 bg-amber-300/10 text-amber-200",
  },

  "everyday-life": {
    icon: FiCoffee,
    color: "border-sky-300/20 bg-sky-300/10 text-sky-200",
  },
};

const DEFAULT_APPEARANCE: TopicAppearance = {
  icon: FiMessageSquare,

  color: "border-violet-300/20 bg-violet-300/10 text-violet-200",
};

interface SquareTopicCardProps {
  topic: SquareTopic;
  className?: string;
}

export function SquareTopicCard({ topic, className }: SquareTopicCardProps) {
  const appearance = Object.hasOwn(TOPIC_APPEARANCE, topic.slug)
    ? TOPIC_APPEARANCE[topic.slug]
    : DEFAULT_APPEARANCE;

  const Icon = appearance.icon;

  return (
    <article
      className={cn(
        "flex h-full flex-col gap-4",
        "rounded-2xl border border-white/10",
        "bg-slate-900/60 p-5",
        "transition-colors hover:border-violet-300/25",
        className,
      )}
    >
      <div
        className={cn(
          "flex size-12 items-center justify-center",
          "rounded-xl border",
          appearance.color,
        )}
      >
        <Icon className="size-6" aria-hidden="true" />
      </div>

      <div className="space-y-2">
        <h3 className="text-base font-semibold text-slate-100">{topic.name}</h3>

        <p className="text-sm leading-relaxed text-slate-400">
          {topic.description}
        </p>
      </div>
    </article>
  );
}
