import type { PerspectiveVector } from "@afterhours/matrix";

export interface SquareTopic {
  id: number;
  slug: string;
  name: string;
  description: string;
}

export interface SquarePost {
  id: number;

  topic: {
    id: number;
    slug: string;
    name: string;
  };

  title: string;
  content: string;

  perspective: PerspectiveVector | null;

  createdAt: string;
}

export interface SquarePostResponse {
  posts: SquarePost[];
  nextCursor: number | null;
}

export interface SquarePostFilters {
  topicId?: number;
  beforeId?: number;
}

export interface CreateSquarePostInput {
  topicId: number;
  title: string;
  content: string;

  perspective?: PerspectiveVector | null;
}

export interface CreateSquarePostResponse {
  id: number;
}
