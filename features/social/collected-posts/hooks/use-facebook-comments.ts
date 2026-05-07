import { useQuery } from "@tanstack/react-query";
import { getFacebookComments } from "../services/collected-posts.service";
import { FacebookCommentsResponse } from "../types";

interface UseFacebookCommentsParams {
  facebookPostDataId: number | null;
  enabled?: boolean;
}

export const useFacebookComments = ({
  facebookPostDataId,
  enabled = true,
}: UseFacebookCommentsParams) => {
  return useQuery<FacebookCommentsResponse, Error>({
    queryKey: ["facebook-comments", facebookPostDataId],
    queryFn: () => getFacebookComments(facebookPostDataId!),
    enabled: enabled && !!facebookPostDataId,
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // No garbage collection cache
    refetchOnMount: 'always',
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};