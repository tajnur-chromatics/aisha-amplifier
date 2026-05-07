import { useQuery } from "@tanstack/react-query";
import { getTikTokComments } from "../services/collected-posts.service";
import { TikTokCommentsResponse } from "../types";

interface UseTikTokCommentsParams {
  tikTokPostDataId: number | null;
  enabled?: boolean;
}

export const useTikTokComments = ({
  tikTokPostDataId,
  enabled = true,
}: UseTikTokCommentsParams) => {
  return useQuery<TikTokCommentsResponse, Error>({
    queryKey: ["tiktok-comments", tikTokPostDataId],
    queryFn: () => getTikTokComments(tikTokPostDataId!),
    enabled: enabled && !!tikTokPostDataId,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
