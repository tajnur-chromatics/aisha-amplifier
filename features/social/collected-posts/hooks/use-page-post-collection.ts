import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { generatePostId } from "@/features/brand-setup/utils/post-helpers";
import type {
  CollectedBrandData,
  CollectedBrandDataPost,
  PostTrainingEligibilityPayload,
} from "@/features/social/collected-posts";
import {
  analyzePageData,
  collectPageData,
  getCollectedPageData,
  type PageDataPlatform,
  postTrainingEligibility,
} from "@/features/social/collected-posts/services/collected-posts.service";

interface UsePagePostCollectionArgs {
  userPageTokenId: number | null | undefined;
  platform: PageDataPlatform | null | undefined;
  brandId?: number | null;
}

export const pageDataQueryKey = (userPageTokenId: number, platform: PageDataPlatform) =>
  ["collected-page-data", userPageTokenId, platform] as const;

export function usePagePostCollection({ userPageTokenId, platform, brandId }: UsePagePostCollectionArgs) {
  const queryClient = useQueryClient();
  const enabled = !!userPageTokenId && !!platform;

  const collectedQuery = useQuery<CollectedBrandData>({
    queryKey: enabled ? pageDataQueryKey(userPageTokenId!, platform!) : ["collected-page-data", "disabled"],
    queryFn: () => getCollectedPageData({ userPageTokenId: userPageTokenId!, platform: platform! }),
    enabled,
    staleTime: 0,
    retry: false,
  });

  const collectMutation = useMutation({
    mutationFn: () => collectPageData({ userPageTokenId: userPageTokenId!, platform: platform! }),
    onSuccess: () => {
      if (enabled) {
        queryClient.invalidateQueries({ queryKey: pageDataQueryKey(userPageTokenId!, platform!) });
      }
    },
    onError: () => {
      toast.error("We couldn't start post collection. Please try again.");
    },
  });

  const posts: CollectedBrandDataPost[] = useMemo(() => collectedQuery.data?.posts ?? [], [collectedQuery.data]);

  // Auto-trigger collection when query succeeds but finds no posts
  const [hasAutoTriggered, setHasAutoTriggered] = useState(false);

  useEffect(() => {
    if (
      !hasAutoTriggered &&
      enabled &&
      !collectedQuery.isLoading &&
      !collectedQuery.isFetching &&
      !collectedQuery.isError &&
      posts.length === 0 &&
      !collectMutation.isPending
    ) {
      setHasAutoTriggered(true);
      collectMutation.mutate();
    }
  }, [
    hasAutoTriggered,
    enabled,
    collectedQuery.isLoading,
    collectedQuery.isFetching,
    collectedQuery.isError,
    posts.length,
    collectMutation,
  ]);

  const queuedPostIds = useMemo(() => new Set(posts.filter((p) => p.isTrainingEligible).map(generatePostId)), [posts]);

  const [selectedPostIds, setSelectedPostIds] = useState<string[]>([]);

  useEffect(() => {
    if (collectedQuery.dataUpdatedAt > 0) {
      setSelectedPostIds(Array.from(queuedPostIds));
    }
  }, [collectedQuery.dataUpdatedAt, queuedPostIds]);

  const togglePostSelection = useCallback((postId: string) => {
    setSelectedPostIds((prev) => (prev.includes(postId) ? prev.filter((p) => p !== postId) : [...prev, postId]));
  }, []);

  const selectAll = useCallback(() => {
    setSelectedPostIds(posts.map(generatePostId));
  }, [posts]);

  const clearSelection = useCallback(() => setSelectedPostIds([]), []);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitAndAnalyze = useCallback(async (): Promise<boolean> => {
    if (!enabled) return false;

    const selectedSet = new Set(selectedPostIds);
    const payload: PostTrainingEligibilityPayload = [];

    for (const post of posts) {
      const postId = generatePostId(post);
      const isNowSelected = selectedSet.has(postId);
      const wasQueued = queuedPostIds.has(postId);

      if (isNowSelected && !wasQueued) {
        payload.push({
          platform: post.platform,
          platformId: post.platformId,
          postId: post.postId,
          isTrainingEligible: true,
        });
      } else if (!isNowSelected && wasQueued) {
        payload.push({
          platform: post.platform,
          platformId: post.platformId,
          postId: post.postId,
          isTrainingEligible: false,
        });
      }
    }

    setIsSubmitting(true);
    try {
      if (payload.length > 0) {
        await postTrainingEligibility(payload);
      }
      await analyzePageData({ userPageTokenId: userPageTokenId!, platform: platform! });

      queryClient.invalidateQueries({ queryKey: pageDataQueryKey(userPageTokenId!, platform!) });
      if (brandId) {
        queryClient.invalidateQueries({ queryKey: ["brand", brandId, "onboarding-status"] });
        queryClient.invalidateQueries({ queryKey: ["brand", brandId, "data-collection-status"] });
      }

      toast.success("Analysis started. We'll notify you when it's ready.");
      return true;
    } catch (error) {
      console.error(error);
      toast.error("We couldn't submit your selection. Please try again.");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [brandId, enabled, platform, posts, queryClient, queuedPostIds, selectedPostIds, userPageTokenId]);

  return {
    collectedData: collectedQuery.data,
    posts,
    isLoading: collectedQuery.isLoading,
    isFetching: collectedQuery.isFetching,
    isError: collectedQuery.isError,
    refetch: collectedQuery.refetch,
    collectMutation,
    isAutoCollecting: hasAutoTriggered && collectMutation.isPending,
    selectedPostIds,
    togglePostSelection,
    selectAll,
    clearSelection,
    isSubmitting,
    submitAndAnalyze,
    hasPosts: posts.length > 0,
  };
}
