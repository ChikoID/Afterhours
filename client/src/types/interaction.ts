import type { LakeStory } from "@/types/lantern-lake";

export type SupportKind = "heard" | "together" | "warmth" | "time" | "peace";

export interface InteractionStatus {
  canInteract: boolean;
  saved: boolean;
  supportKind: SupportKind | null;
}

export interface PersonalMemory {
  id: number;
  storyId: number;
  story: LakeStory | null;
}

export interface ReceivedSupport {
  id: number;
  storyId: number;
  storyTitle: string;
  kind: SupportKind;
  createdAt: string;
}

export interface CollectionPage<T> {
  items: T[];
  nextCursor: number | null;
}
