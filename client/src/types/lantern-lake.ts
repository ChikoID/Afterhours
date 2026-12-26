import type { EmotionVector } from "@afterhours/matrix";

export interface LakeStory {
  id: number;
  title: string;
  content: string;
  emotions: EmotionVector;
}

export interface LakeSlot {
  x: number;
  y: number;
}

export interface LanternPage<T = LakeStory> {
  stories: T[];
  page: number;
  pageCount: number;
  total: number;
}

export interface OwnedLantern extends LakeStory {
  moderationStatus: "visible" | "hidden";
}

export type ReportReason = "privacy" | "harassment" | "unsafe" | "other";

export interface EmotionalDiscoveryInput {
  emotions: EmotionVector;
  excludeId?: number | null;
}

export interface DiscoveryMatch extends LakeStory {
  similarity: number;
}

export interface EmotionalDiscoveryResult {
  reference: EmotionVector;
  matches: DiscoveryMatch[];
}
