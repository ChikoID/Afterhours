import { locations } from "@/config/locations";
import type { WorldLocation } from "@/config/locations";

export type HotspotPosition = {
  x: number;
  y: number;
};

export type WorldHotspotLocation = WorldLocation & {
  position: HotspotPosition;
};

export const WORLD_MAP_IMAGE = `${import.meta.env.BASE_URL}assets/world/midnight-world.png`;

const hotspotPositions: Record<string, HotspotPosition> = {
  "quiet-room": {
    x: 22,
    y: 27,
  },

  "lantern-lake": {
    x: 21,
    y: 69,
  },

  "heartbreak-cafe": {
    x: 80,
    y: 28,
  },

  "midnight-square": {
    x: 76,
    y: 70,
  },
};

export const worldHotspots: WorldHotspotLocation[] = locations.flatMap(
  (location) => {
    const position = hotspotPositions[location.id];

    if (!position) {
      return [];
    }

    return [
      {
        ...location,
        position,
      },
    ];
  },
);
