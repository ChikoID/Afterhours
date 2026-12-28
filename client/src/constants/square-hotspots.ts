import { FiMessageSquare, FiMic, FiCompass, FiBookOpen } from "react-icons/fi";

import type { SquareHotspotData } from "@/types/square-hotspot";

export const SQUARE_HOTSPOTS: SquareHotspotData[] = [
  {
    id: "discussion",

    title: "Discussion Board",

    description: "Explore different discussion topics and shared perspectives.",

    x: 22,
    y: 36,

    icon: FiMessageSquare,
    accent: "text-violet-200",
  },

  {
    id: "composer",

    title: "Open Mic",

    description:
      "A quiet place to express your thoughts without revealing your identity.",

    x: 77.5,
    y: 35,

    icon: FiMic,
    accent: "text-amber-200",
  },

  {
    id: "perspective",

    title: "Perspective Fountain",

    description:
      "Discover how different perspectives can connect through mathematics.",

    x: 50,
    y: 49,

    icon: FiCompass,
    accent: "text-emerald-200",
  },

  {
    id: "journal",

    title: "Reflection Journal",

    description: "Revisit your own thoughts and past contributions.",

    x: 80,
    y: 67,

    icon: FiBookOpen,
    accent: "text-rose-200",
  },
];
