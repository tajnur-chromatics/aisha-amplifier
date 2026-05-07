import { useQuery } from "@tanstack/react-query";
import { getInstagramComments } from "../services/collected-posts.service";
import { InstagramCommentsResponse } from "../types";

interface UseInstagramCommentsParams {
  instagramPostDataId: number | null;
  enabled?: boolean;
}

export const useInstagramComments = ({
  instagramPostDataId,
  enabled = true,
}: UseInstagramCommentsParams) => {
  return useQuery<InstagramCommentsResponse, Error>({
    queryKey: ["instagram-comments", instagramPostDataId],
    queryFn: () => getInstagramComments(instagramPostDataId!),
    enabled: enabled && !!instagramPostDataId,
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // No garbage collection cache
    refetchOnMount: 'always',
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};