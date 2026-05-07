import { api } from "@/services/api";
import {
  AiGeneratedPost,
  AiGeneratedPostsParams,
  AiGeneratedPostsResponse,
  UpdateAiGeneratedPostRequest,
  PaginationHeader,
} from "../types";

const BASE_URL = "/AiGeneratedPost";

export const getAiGeneratedPosts = async (
  params?: AiGeneratedPostsParams,
  pagination?: Partial<PaginationHeader>
): Promise<{
  data: AiGeneratedPostsResponse;
  pagination: PaginationHeader;
}> => {
  const response = await api.get<AiGeneratedPostsResponse>(BASE_URL, {
    params: {
      ...params,
      pageNumber: pagination?.currentPage || 1,
      per_page: pagination?.itemsPerPage || 10,
    },
  });

  // Parse pagination from response headers
  const paginationHeader = response.headers["pagination"];
  const parsedPagination: PaginationHeader = paginationHeader
    ? JSON.parse(paginationHeader)
    : {
        currentPage: 1,
        itemsPerPage: 10,
        totalItems: 0,
        totalPages: 0,
      };

  return {
    data: response.data,
    pagination: parsedPagination,
  };
};

export const getAiGeneratedPostById = async (
  aiGeneratedPostId: number
): Promise<AiGeneratedPost> => {
  const response = await api.get<AiGeneratedPost>(
    `/aiGeneratedPost/${aiGeneratedPostId}`
  );
  return response.data;
};

export const updateAiGeneratedPost = async (
  request: UpdateAiGeneratedPostRequest
): Promise<void> => {
  await api.put(BASE_URL, request);
};

export const deleteAiGeneratedPost = async (
  aiGeneratedPostId: number
): Promise<void> => {
  await api.delete(`/aiGeneratedPost/${aiGeneratedPostId}`);
};

export const publishNowAiGeneratedPost = async (
  aiGeneratedPostId: number
): Promise<void> => {
  await api.post(
    `${BASE_URL}/PublishAiGeneratedPostInstantly?id=${aiGeneratedPostId}`
  );
};
