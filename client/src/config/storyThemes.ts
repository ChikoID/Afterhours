import { FiHeart, FiUsers, FiMoon, FiCompass } from "react-icons/fi";

import type { IconType } from "react-icons";

import type { StoryTheme } from "@/types/interactive-story";

interface StoryThemeConfig {
  label: string;
  icon: IconType;
  className: string;
}

export const STORY_THEMES: Record<StoryTheme, StoryThemeConfig> = {
  heartbreak: {
    label: "Heartbreak",
    icon: FiHeart,
    className: "border-rose-300/20 bg-rose-300/10 text-rose-200",
  },

  friendship: {
    label: "Friendship",
    icon: FiUsers,
    className: "border-emerald-300/20 bg-emerald-300/10 text-emerald-200",
  },

  loneliness: {
    label: "Loneliness",
    icon: FiMoon,
    className: "border-violet-300/20 bg-violet-300/10 text-violet-200",
  },

  "self-discovery": {
    label: "Self-discovery",
    icon: FiCompass,
    className: "border-amber-300/20 bg-amber-300/10 text-amber-200",
  },
};
