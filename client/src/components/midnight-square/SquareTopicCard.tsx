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

  active?: boolean;

  onSelect: (topicId: number) => void;

  className?: string;
}

export function SquareTopicCard({
  topic,
  active = false,
  onSelect,
  className,
}: SquareTopicCardProps) {
  const appearance = Object.hasOwn(TOPIC_APPEARANCE, topic.slug)
    ? TOPIC_APPEARANCE[topic.slug]
    : DEFAULT_APPEARANCE;

  const Icon = appearance.icon;

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => {
        onSelect(topic.id);
      }}
      className={cn(
        "flex h-full w-full flex-col gap-4",
        "rounded-2xl border p-5 text-left",
        "transition-colors",
        "focus-visible:outline-none focus-visible:ring-2",
        "focus-visible:ring-violet-200",

        active
          ? "border-violet-300/40 bg-violet-300/10"
          : "border-white/10 bg-slate-900/60 hover:border-violet-300/25",

        className,
      )}
    >
      <span
        className={cn(
          "flex size-12 items-center justify-center",
          "rounded-xl border",
          appearance.color,
        )}
      >
        <Icon className="size-6" aria-hidden="true" />
      </span>

      <span className="space-y-2">
        <span className="block text-base font-semibold text-slate-100">
          {topic.name}
        </span>

        <span className="block text-sm leading-relaxed text-slate-400">
          {topic.description}
        </span>
      </span>
    </button>
  );
}
