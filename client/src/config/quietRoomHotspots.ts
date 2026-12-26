export interface RoomHotspotConfig {
  id: "journal" | "desk";

  label: string;

  x: number;
  y: number;

  width: number;
  height: number;

  markerY: number;

  variant: "lavender" | "amber";
}

export const QUIET_ROOM_HOTSPOTS: RoomHotspotConfig[] = [
  {
    id: "journal",
    label: "Open journal",

    x: 5,
    y: 25,

    width: 15,
    height: 54,

    markerY: 50,

    variant: "lavender",
  },
  {
    id: "desk",
    label: "Write a story",

    x: 68,
    y: 48,

    width: 28,
    height: 35,

    markerY: 17,

    variant: "amber",
  },
];
