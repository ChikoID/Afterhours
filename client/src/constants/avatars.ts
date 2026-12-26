export const AVATAR_IDS = [
  "moon",
  "cat",
  "fox",
  "star",
  "cloud",
  "frog",
] as const;

export type AvatarId = (typeof AVATAR_IDS)[number];

interface AvatarDefinition {
  id: AvatarId;
  name: string;
  description: string;
  colors: string[];
  pixels: string[];
}

export const AVATARS: AvatarDefinition[] = [
  {
    id: "moon",
    name: "Luna",
    description: "The quiet moon",
    colors: ["#25243C", "#F5D68C", "#FFF0B7", "#25243C"],
    pixels: [
      "00011000",
      "00111000",
      "01110000",
      "01110000",
      "01110011",
      "01111110",
      "00111100",
      "00000000",
    ],
  },
  {
    id: "cat",
    name: "Mochi",
    description: "The sleepy cat",
    colors: ["#25243C", "#B5A2DE", "#E5D9FF", "#353048"],
    pixels: [
      "01000010",
      "01100110",
      "01111110",
      "11222211",
      "11322311",
      "11233211",
      "01111110",
      "00111100",
    ],
  },
  {
    id: "fox",
    name: "Maple",
    description: "The gentle fox",
    colors: ["#25243C", "#D69377", "#FFE2C6", "#41304A"],
    pixels: [
      "11000011",
      "11100111",
      "11111111",
      "11311311",
      "12211221",
      "02233220",
      "00222200",
      "00000000",
    ],
  },
  {
    id: "star",
    name: "Nova",
    description: "The little star",
    colors: ["#25243C", "#E5BB70", "#FFF1BC", "#584151"],
    pixels: [
      "00011000",
      "00011000",
      "11022011",
      "11122111",
      "01322310",
      "00133100",
      "01100110",
      "01000010",
    ],
  },
  {
    id: "cloud",
    name: "Misty",
    description: "The wandering cloud",
    colors: ["#25243C", "#C0BCD9", "#EAE7F8", "#73677D"],
    pixels: [
      "00000000",
      "00011000",
      "00122100",
      "01122210",
      "12222221",
      "12322321",
      "01111110",
      "00000000",
    ],
  },
  {
    id: "frog",
    name: "Fern",
    description: "The calm frog",
    colors: ["#25243C", "#88AD92", "#C4DDB2", "#314B42"],
    pixels: [
      "01100110",
      "12311231",
      "12211221",
      "11222211",
      "12222221",
      "12233221",
      "01111110",
      "00111100",
    ],
  },
];

export function getAvatar(avatarId: string | null): AvatarDefinition {
  return AVATARS.find((avatar) => avatar.id === avatarId) ?? AVATARS[0]!;
}
