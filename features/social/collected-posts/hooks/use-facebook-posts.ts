import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getFacebookPosts } from "../services/collected-posts.service";
import { PaginatedRequest, PaginatedResponse, FacebookPost } from "../types";

interface UseFacebookPostsParams {
  pageNumber?: number;
  pageSize?: number;
  userPageTokenId: number;
  enabled?: boolean;
}

export const useFacebookPosts = ({
  pageNumber = 1,
  pageSize = 10,
  userPageTokenId,
  enabled = true,
}: UseFacebookPostsParams) => {
  const params: PaginatedRequest = {
    pageNumber,
    pageSize,
    userPageTokenId,
  };

  return useQuery<PaginatedResponse<FacebookPost>, Error>({
    queryKey: ["facebook-posts", params],
    queryFn: () => getFacebookPosts(params),
    enabled: enabled && !!userPageTokenId,
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // No garbage collection cache
    refetchOnMount: 'always',
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    placeholderData: keepPreviousData, // Keep previous data while fetching new page
  });
};