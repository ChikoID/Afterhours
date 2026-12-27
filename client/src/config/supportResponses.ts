import {
  FiHeart,
  FiUsers,
  FiCoffee,
  FiMoon,
  FiMessageCircle,
} from "react-icons/fi";

import type { IconType } from "react-icons";
import type { SupportKind } from "@/types/interaction";

export interface SupportResponse {
  kind: SupportKind;
  label: string;
  icon: IconType;
}

export const SUPPORT_RESPONSES: SupportResponse[] = [
  {
    kind: "heard",
    label: "I hear you",
    icon: FiMessageCircle,
  },
  {
    kind: "together",
    label: "You're not alone",
    icon: FiUsers,
  },
  {
    kind: "warmth",
    label: "Sending warmth",
    icon: FiHeart,
  },
  {
    kind: "time",
    label: "Take your time",
    icon: FiCoffee,
  },
  {
    kind: "peace",
    label: "Wishing you peace",
    icon: FiMoon,
  },
];

export function getSupportResponse(kind: SupportKind) {
  return SUPPORT_RESPONSES.find((response) => response.kind === kind)!;
}
