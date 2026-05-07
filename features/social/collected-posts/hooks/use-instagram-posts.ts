import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getInstagramPosts } from "../services/collected-posts.service";
import { PaginatedRequest, PaginatedResponse, InstagramPost } from "../types";

interface UseInstagramPostsParams {
  pageNumber?: number;
  pageSize?: number;
  userPageTokenId: number;
  enabled?: boolean;
}

export const useInstagramPosts = ({
  pageNumber = 1,
  pageSize = 10,
  userPageTokenId,
  enabled = true,
}: UseInstagramPostsParams) => {
  const params: PaginatedRequest = {
    pageNumber,
    pageSize,
    userPageTokenId,
  };

  return useQuery<PaginatedResponse<InstagramPost>, Error>({
    queryKey: ["instagram-posts", params],
    queryFn: () => getInstagramPosts(params),
    enabled: enabled && !!userPageTokenId,
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // No garbage collection cache
    refetchOnMount: 'always',
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    placeholderData: keepPreviousData, // Keep previous data while fetching new page
  });
};