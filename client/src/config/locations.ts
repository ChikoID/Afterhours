import { FaHouse, FaWater, FaMugHot, FaComments } from "react-icons/fa6";

import type { IconType } from "react-icons";

export type WorldLocation = {
  id: string;
  name: string;
  description: string;
  path: string;
  color: string;
  icon: IconType;
};

export const locations: WorldLocation[] = [
  {
    id: "quiet-room",
    name: "The Quiet Room",
    description: "Ruang untuk cerita yang belum terucapkan.",
    path: "/world/quiet-room",
    color: "#D9A0B4",
    icon: FaHouse,
  },
  {
    id: "lantern-lake",
    name: "Lantern Lake",
    description: "Temukan cahaya dari cerita orang lain.",
    path: "/world/lantern-lake",
    color: "#8CB5AC",
    icon: FaWater,
  },
  {
    id: "heartbreak-cafe",
    name: "Heartbreak Café",
    description: "Tempat singgah untuk berbagai kisah kehidupan.",
    path: "/world/heartbreak-cafe",
    color: "#F4D5A0",
    icon: FaMugHot,
  },
  {
    id: "midnight-square",
    name: "Midnight Square",
    description: "Ruang untuk berbagi pikiran dan perspektif.",
    path: "/world/midnight-square",
    color: "#9381BD",
    icon: FaComments,
  },
];
