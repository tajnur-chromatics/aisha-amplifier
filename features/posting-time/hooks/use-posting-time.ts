import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getPostingTimes, upsertPostingTime } from "../services/posting-time.service";
import type { UpsertPostingTimeRequest } from "../types";

/**
 * Query key for posting-time related queries
 */
const QUERY_KEY = "posting-time";

/**
 * Hook to upsert posting time data for an account
 * Call this before fetching recommendations to ensure data exists
 *
 * @returns Mutation for upserting posting time data
 *
 * @example
 * const { mutateAsync: upsert } = useUpsertPostingTime();
 * await upsert({ userPageTokenId: 29 });
 */
export const useUpsertPostingTime = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpsertPostingTimeRequest) => upsertPostingTime(request),
    onSuccess: (_, variables) => {
      // Invalidate both per-page and aggregated posting times queries
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY, variables.userPageTokenId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY, "all"],
      });
    },
    onError: (error) => {
      console.error("Failed to upsert posting time:", error);
      toast.error("Failed to prepare AI recommendations");
    },
  });
};

/**
 * Hook to fetch AI-recommended posting times for an account
 *
 * @param userPageTokenId - The page token ID to fetch recommendations for
 * @param enabled - Whether the query should run (default: false)
 * @returns React Query result with posting time recommendations
 *
 * @example
 * const { data: times, isLoading } = usePostingTimes(29, aiOptimalTime);
 *
 * @example
 * // With conditional enabling
 * const [enabled, setEnabled] = useState(false);
 * const { data } = usePostingTimes(userPageTokenId, enabled);
 */
export const usePostingTimes = (userPageTokenId: number | null | undefined, enabled: boolean = false) => {
  return useQuery({
    queryKey: [QUERY_KEY, userPageTokenId],
    queryFn: () =>
      getPostingTimes({
        UserPageTokenId: userPageTokenId!,
        PageNumber: 1,
        PageSize: 100,
      }),
    enabled: enabled && !!userPageTokenId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to fetch ALL AI-recommended posting times (across all pages)
 * Calls PostingTime API without UserPageTokenId filter
 */
export const useAllPostingTimes = (enabled: boolean = false) => {
  return useQuery({
    queryKey: [QUERY_KEY, "all"],
    queryFn: () =>
      getPostingTimes({
        PageNumber: 1,
        PageSize: 100,
      }),
    enabled,
    staleTime: 5 * 60 * 1000,
  });
};
