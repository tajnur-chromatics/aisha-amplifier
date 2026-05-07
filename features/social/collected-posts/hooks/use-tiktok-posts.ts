import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getTikTokPosts } from "../services/collected-posts.service";
import { PaginatedRequest, PaginatedResponse, TikTokPost } from "../types";

interface UseTikTokPostsParams {
  pageNumber?: number;
  pageSize?: number;
  userTikTokTokenId: number;
  enabled?: boolean;
}

export const useTikTokPosts = ({
  pageNumber = 1,
  pageSize = 10,
  userTikTokTokenId,
  enabled = true,
}: UseTikTokPostsParams) => {
  const params: PaginatedRequest = {
    pageNumber,
    pageSize,
    userPageTokenId: userTikTokTokenId,
  };

  return useQuery<PaginatedResponse<TikTokPost>, Error>({
    queryKey: ["tiktok-posts", params],
    queryFn: () => getTikTokPosts(params),
    enabled: enabled && !!userTikTokTokenId,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    placeholderData: keepPreviousData,
  });
};
