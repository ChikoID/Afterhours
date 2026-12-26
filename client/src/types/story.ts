import type { EmotionVector } from "@afterhours/matrix";

export type StoryVisibility = "private" | "public";

export interface Story {
  id: number;
  title: string;
  content: string;
  visibility: StoryVisibility;
  emotions: EmotionVector;
  createdAt: string;
  updatedAt: string;
}

export interface StoryInput {
  title: string;
  content: string;
  emotions: EmotionVector;
}

export interface StoryResponse {
  story: Story;
}

export interface StoryListResponse {
  stories: Story[];
  nextCursor: number | null;
}
