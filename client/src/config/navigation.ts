import { FiMap, FiGrid, FiHome } from "react-icons/fi";
import type { IconType } from "react-icons";
import { locations } from "@/config/locations";

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: IconType;
  end?: boolean;
}

export const navigationItems: NavigationItem[] = [
  {
    id: "world",
    label: "World",
    path: "/world",
    icon: FiMap,
    end: true,
  },

  ...locations.map((location) => ({
    id: location.id,
    label: location.name,
    path: location.path,
    icon: location.icon,
    end: true,
  })),
];
export const sanctuaryNavigation: NavigationItem = {
  id: "sanctuary",
  label: "My Sanctuary",
  path: "/world/quiet-room/sanctuary",
  icon: FiHome,
  end: true,
};
export const matrixNavigation: NavigationItem = {
  id: "matrix",
  label: "Matrix Studio",
  path: "/matrix-dashboard",
  icon: FiGrid,
  end: true,
};
