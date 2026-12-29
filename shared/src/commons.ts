export const commonsShop = [
  { id: "iris", slot: "outfit", price: 0, color: "#ae99ff" },
  { id: "mint", slot: "outfit", price: 5, color: "#6ae3bc" },
  { id: "rose", slot: "outfit", price: 8, color: "#fa849e" },
  { id: "none", slot: "hat", price: 0, color: "#64748b" },
  { id: "beanie", slot: "hat", price: 4, color: "#ff9366" },
  { id: "crown", slot: "hat", price: 12, color: "#ffdc78" },
] as const;
export const skinColors = ["#ffdbb1", "#d69362", "#884f3d"];
export const exchanges = [
  { resource: "Stardust", cost: 5 },
  { resource: "Moonlight", cost: 2 },
  { resource: "Warmth", cost: 1 },
];
export interface Look { outfit: string; hat: string; skin: number }
export interface Player extends Look { id: number; username: string; x: number; y: number }
export interface Wallet extends Look {
  coins: number; revision: number; balance: number[]; items: string[];
}
export interface ChatLine { username: string; text: string; scope: "world" | "near" }
export const directions = { up: [0,-1], down: [0,1], left: [-1,0], right: [1,0] } as const;
export type Direction = keyof typeof directions;
export const chatRadius = 5;
export const stepMs = 150;
export function tile(x: number, y: number) {
  if (x <= 0 || y <= 0 || x >= 24 || y >= 16) return "tree";
  if ((x-12)**2 + (y-6)**2 <= 6) return "water";
  if ([4, 20].includes(x) && [4, 12].includes(y)) return "lamp";
  if ([6, 7, 17, 18].includes(x) && [5, 11].includes(y)) return "tree";
  return x === 12 || y === 9 || y === 3 ? "path" : "grass";
}
