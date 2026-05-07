import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { useBrandSetup } from "@/context/brand-setup-context";
import type { PageSelectionInfo } from "@/features/brand-setup/components/source-pill";
import { generatePostId, SCROLL_CONTAINER_SELECTOR } from "@/features/brand-setup/utils/post-helpers";
import type { PostTrainingEligibilityPayload } from "@/features/social/collected-posts";
import {
  collectBrandData,
  getCollectedBrandData,
  postTrainingEligibility,
} from "@/features/social/collected-posts/services/collected-posts.service";

export function usePostSelection() {
  const queryClient = useQueryClient();
  const { brandId } = useBrandSetup();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPostIds, setSelectedPostIds] = useState<string[]>([]);

  // Scroll refs
  const pageRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const setPageRef = useCallback((key: string, el: HTMLDivElement | null) => {
    if (el) pageRefs.current.set(key, el);
    else pageRefs.current.delete(key);
  }, []);
  const scrollToPage = useCallback((key: string) => {
    const el = pageRefs.current.get(key);
    if (!el) return;
    const scrollContainer = el.closest(SCROLL_CONTAINER_SELECTOR);
    if (scrollContainer) {
      const containerRect = scrollContainer.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const offset = elRect.top - containerRect.top + scrollContainer.scrollTop - window.innerHeight * 0.4;
      scrollContainer.scrollTo({ top: offset, behavior: "smooth" });
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  // Query
  const {
    data: collectedBrandData = [],
    isPending,
    isFetching,
    dataUpdatedAt,
    refetch: fetchData,
  } = useQuery({
    queryKey: ["collected-brand-data", brandId],
    queryFn: async () => {
      await collectBrandData(brandId!);
      const res = await getCollectedBrandData(brandId!);
      return res || [];
    },
    enabled: !!brandId,
    staleTime: 0,
  });

  // Pre-select queued posts whenever fresh data arrives
  useEffect(() => {
    if (collectedBrandData.length > 0 && dataUpdatedAt > 0) {
      const queuedIds = collectedBrandData
        .flatMap((d) => d.posts || [])
        .filter((p) => p.isTrainingEligible)
        .map((p) => generatePostId(p));
      setSelectedPostIds(queuedIds);
    }
  }, [dataUpdatedAt]); // eslint-disable-line react-hooks/exhaustive-deps

  const queuedPostIds = useMemo(() => {
    return new Set(
      collectedBrandData
        .flatMap((d) => d.posts || [])
        .filter((p) => p.isTrainingEligible)
        .map((p) => generatePostId(p)),
    );
  }, [collectedBrandData]);

  const allPosts = useMemo(() => {
    return (collectedBrandData || []).flatMap((data) => data.posts || []);
  }, [collectedBrandData]);

  const togglePostSelection = (postId: string) => {
    setSelectedPostIds((prev) => (prev.includes(postId) ? prev.filter((p) => p !== postId) : [...prev, postId]));
  };

  const selectAll = () => setSelectedPostIds(allPosts.map((p) => generatePostId(p)));
  const clearSelection = () => setSelectedPostIds([]);

  const hasSelectionPerPage = useMemo(() => {
    if (collectedBrandData.length === 0) return false;
    const selectedSet = new Set(selectedPostIds);
    return collectedBrandData.every(
      (page) => page.posts.length === 0 || page.posts.some((p) => selectedSet.has(generatePostId(p))),
    );
  }, [collectedBrandData, selectedPostIds]);

  const pageSelectionInfo: PageSelectionInfo[] = useMemo(() => {
    const selectedSet = new Set(selectedPostIds);
    return collectedBrandData.map((page) => {
      const key = String(page.userPageTokenId);
      const selectedCount = page.posts.filter((p) => selectedSet.has(generatePostId(p))).length;
      return {
        key,
        name: page.pageName || page.instagramUsername || "Unknown Page",
        platform: page.platform,
        totalPosts: page.posts.length,
        selectedCount,
        hasSelection: page.posts.length === 0 || selectedCount > 0,
      };
    });
  }, [collectedBrandData, selectedPostIds]);

  const submitSelection = async (): Promise<boolean> => {
    const selectedSet = new Set(selectedPostIds);
    const payload: PostTrainingEligibilityPayload = [];

    for (const post of allPosts) {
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

    if (payload.length > 0) {
      setIsSubmitting(true);
      try {
        await postTrainingEligibility(payload);
        queryClient.invalidateQueries({ queryKey: ["collected-brand-data", brandId] });
      } catch (error) {
        console.error(error);
        toast.error("We couldn't start post training due to an unexpected issue.");
        setIsSubmitting(false);
        return false;
      }
      setIsSubmitting(false);
    }

    return true;
  };

  return {
    collectedBrandData,
    allPosts,
    isPending,
    isFetching,
    fetchData,
    selectedPostIds,
    isSubmitting,
    hasSelectionPerPage,
    pageSelectionInfo,
    togglePostSelection,
    selectAll,
    clearSelection,
    submitSelection,
    setPageRef,
    scrollToPage,
  };
}
