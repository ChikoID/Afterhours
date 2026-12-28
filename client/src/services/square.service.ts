import { apiGet, apiPost, apiDelete } from "@/services/api";

import type {
  SquareTopic,
  SquarePostResponse,
  SquarePostFilters,
  CreateSquarePostInput,
  CreateSquarePostResponse,
} from "@/types/square";

import type {
  SquareRepliesResponse,
  CreateSquareReplyInput,
  CreateSquareReplyResponse,
  SquareReportReason,
  SquareReportResponse,
} from "@/types/square";

import type {
  PerspectiveDiscoveryInput,
  PerspectiveDiscoveryResponse,
} from "@/types/square";

import type {
  SquareContributionKind,
  SquareContributionsResponse,
  WithdrawContributionResponse,
} from "@/types/square";

const BASE_URL = "/api/midnight-square";

export const squareService = {
  getTopics() {
    return apiGet<SquareTopic[]>(`${BASE_URL}/topics`);
  },

  getPosts(filters: SquarePostFilters = {}) {
    const query = new URLSearchParams();

    if (filters.topicId !== undefined) {
      query.set("topicId", String(filters.topicId));
    }

    if (filters.beforeId !== undefined) {
      query.set("beforeId", String(filters.beforeId));
    }

    const search = query.toString();

    return apiGet<SquarePostResponse>(
      `${BASE_URL}/posts${search ? `?${search}` : ""}`,
    );
  },

  createPost(input: CreateSquarePostInput) {
    return apiPost<CreateSquarePostResponse>(`${BASE_URL}/posts`, input);
  },

  getReplies(postId: number, beforeId?: number) {
    const query = new URLSearchParams();

    if (beforeId !== undefined) {
      query.set("beforeId", String(beforeId));
    }

    const search = query.toString();

    return apiGet<SquareRepliesResponse>(
      `${BASE_URL}/posts/${postId}/replies${search ? `?${search}` : ""}`,
    );
  },

  createReply(postId: number, input: CreateSquareReplyInput) {
    return apiPost<CreateSquareReplyResponse>(
      `${BASE_URL}/posts/${postId}/replies`,
      input,
    );
  },

  reportPost(postId: number, reason: SquareReportReason) {
    return apiPost<SquareReportResponse>(`${BASE_URL}/posts/${postId}/report`, {
      reason,
    });
  },

  reportReply(postId: number, replyId: number, reason: SquareReportReason) {
    return apiPost<SquareReportResponse>(
      `${BASE_URL}/posts/${postId}/replies/${replyId}/report`,
      {
        reason,
      },
    );
  },

  discoverPerspectives(input: PerspectiveDiscoveryInput) {
    return apiPost<PerspectiveDiscoveryResponse>(
      `${BASE_URL}/perspectives/discover`,
      input,
    );
  },

  getContributions(kind: SquareContributionKind, beforeId?: number) {
    const query = new URLSearchParams({
      kind,
    });

    if (beforeId !== undefined) {
      query.set("beforeId", String(beforeId));
    }

    return apiGet<SquareContributionsResponse>(
      `${BASE_URL}/contributions?${query.toString()}`,
    );
  },

  withdrawContribution(kind: SquareContributionKind, id: number) {
    return apiDelete<WithdrawContributionResponse>(
      `${BASE_URL}/contributions/${kind}/${id}`,
    );
  },
};
