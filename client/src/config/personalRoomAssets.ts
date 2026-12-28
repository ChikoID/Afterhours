const base = import.meta.env.BASE_URL;

export const PERSONAL_ROOM_IMAGE = base + "assets/world/personal-room.png";
export const DECORATION_ATLAS = base + "assets/personal-room/decorations.png";

const positions: Record<string, string> = {
  "moon-lamp": "0% 0%",
  "sage-plant": "50% 0%",
  bookshelf: "100% 0%",
  "star-garland": "0% 100%",
  "cozy-cushion": "50% 100%",
  "music-box": "100% 100%",
};

export function getDecorationPosition(slug: string): string | undefined {
  return positions[slug];
}

// Measured relative baselines within the generated 512 × 512 cells.
const baselines: Record<string, number> = {
  "moon-lamp": 93,
  "sage-plant": 93,
  bookshelf: 93,
  "star-garland": 86,
  "cozy-cushion": 84,
  "music-box": 86,
};

export function getDecorationBaseline(slug: string): number {
  return baselines[slug] ?? 90;
}
