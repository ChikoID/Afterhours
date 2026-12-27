import { cn } from "@/utils/cn";

import { STORY_THEMES } from "@/config/storyThemes";

import type { StoryTheme } from "@/types/interactive-story";

interface StoryThemeBadgeProps {
  theme: StoryTheme;
  className?: string;
}

export default function StoryThemeBadge({
  theme,
  className,
}: StoryThemeBadgeProps) {
  const config = STORY_THEMES[theme];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5",
        "rounded-full border px-3 py-1",
        "text-xs font-medium",
        config.className,
        className,
      )}
    >
      <Icon aria-hidden="true" />
      {config.label}
    </span>
  );
}
