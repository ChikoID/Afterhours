import { FiBookOpen, FiCoffee, FiMail, FiArchive } from "react-icons/fi";

import type { CafeHotspotData } from "@/types/cafe-hotspot";

export const CAFE_HOTSPOTS: CafeHotspotData[] = [
  {
    id: "catalog",
    title: "Story Notebook",
    description: "Discover stories waiting to be told.",
    x: 18,
    y: 63,
    icon: FiBookOpen,
    accent: "text-amber-200",
  },
  {
    id: "opening",
    title: "Window Seat",
    description: "Take a seat and begin The Last Cup.",
    x: 50,
    y: 53,
    icon: FiCoffee,
    accent: "text-pink-200",
  },
  {
    id: "state-lab",
    title: "Letter Corner",
    description: "See how choices transform a story.",
    x: 79,
    y: 57,
    icon: FiMail,
    accent: "text-violet-200",
  },
  {
    id: "session",
    title: "Memory Shelf",
    description: "Explore your saved journeys and collected endings.",
    x: 88,
    y: 34,
    icon: FiArchive,
    accent: "text-emerald-200",
  },
];
