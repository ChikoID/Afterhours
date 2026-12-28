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

export interface SquareReply {
  id: number;

  content: string;

  createdAt: string;
}

export interface SquareRepliesResponse {
  postId: number;

  replies: SquareReply[];

  nextCursor: number | null;
}

export interface CreateSquareReplyInput {
  content: string;
}

export interface CreateSquareReplyResponse {
  id: number;
}

export type SquareReportReason = "privacy" | "harassment" | "unsafe" | "other";

export interface SquareReportResponse {
  reported: boolean;
}

export interface PerspectiveDiscoveryInput {
  perspective: PerspectiveVector;

  topicId?: number | null;
}

export interface PerspectiveDiscoveryItem {
  post: SquarePost & {
    perspective: PerspectiveVector;
  };

  similarity: number;
}

export interface PerspectiveDiscoveryResponse {
  reference: PerspectiveVector;

  candidateCount: number;

  matchCount: number;

  minimumSimilarity: number;

  items: PerspectiveDiscoveryItem[];
}

export type SquareContributionKind = "posts" | "replies";

export type SquareModerationStatus = "visible" | "hidden";

export interface SquareContribution {
  id: number;

  postId: number;

  title: string | null;

  content: string;

  perspective: PerspectiveVector | null;

  moderationStatus: SquareModerationStatus;

  publiclyVisible: boolean;

  createdAt: string;
}

export interface SquareContributionsResponse {
  kind: SquareContributionKind;

  items: SquareContribution[];

  nextCursor: number | null;
}

export interface WithdrawContributionResponse {
  withdrawn: boolean;
}

export type SquareChangeScope = "posts" | "replies";
