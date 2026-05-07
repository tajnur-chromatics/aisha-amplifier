"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { useBrandContext } from "@/context/brand-context";
import { useAishaSchedulers } from "@/features/aisha-scheduler/hooks";
import type { AishaScheduler, AishaSchedulerParams } from "@/features/aisha-scheduler/types";
import { AishaContentType } from "@/features/aisha-scheduler/types";
import type { ContentStudioTabId, ContentTypeFilter, PlatformFilter, SortOption } from "../types";
import { CONTENT_STUDIO_TABS, TAB_TO_STATUS } from "../types";
import { useAccumulatedPages } from "./use-accumulated-pages";

const VALID_TABS = new Set(CONTENT_STUDIO_TABS.map((t) => t.id));

const CONTENT_TYPE_MAP: Record<ContentTypeFilter, AishaContentType | undefined> = {
  all: undefined,
  post: AishaContentType.Text,
  image: AishaContentType.Image,
  reel: AishaContentType.Video,
};

const getSchedulerId = (p: AishaScheduler) => p?.bentoSchedulerId;

export function useContentStudio() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { selectedBrand, isBrandReady } = useBrandContext();

  // --- Tab state (synced to URL) ---
  const [activeTab, setActiveTab] = useState<ContentStudioTabId>(() => {
    const tab = searchParams.get("tab");
    return tab && VALID_TABS.has(tab as ContentStudioTabId) ? (tab as ContentStudioTabId) : "all";
  });

  const onTabChange = useCallback(
    (tab: ContentStudioTabId) => {
      setActiveTab(tab);
      const params = new URLSearchParams(searchParams.toString());
      if (tab === "all") {
        params.delete("tab");
      } else {
        params.set("tab", tab);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [searchParams, router, pathname],
  );

  // --- Filter state ---
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformFilter>("all");
  const [selectedType, setSelectedType] = useState<ContentTypeFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const isUnscheduledTab = activeTab === "unscheduled";

  // --- Sort comparator for scheduled posts ---
  // Scheduled tab always uses ascending order (upcoming posts first) to match the API's OrderBy.
  // Other tabs respect the user's sort selection.
  const schedulerCompareFn = useMemo(
    () => (a: AishaScheduler, b: AishaScheduler) => {
      const aTime = new Date(a.whenToPublish).getTime();
      const bTime = new Date(b.whenToPublish).getTime();
      if (activeTab === "scheduled") return aTime - bTime;
      return sortBy === "newest" ? bTime - aTime : aTime - bTime;
    },
    [sortBy, activeTab],
  );

  // --- API params ---
  const apiParams = useMemo((): AishaSchedulerParams => {
    const params: AishaSchedulerParams = {};
    if (selectedBrand?.brandId) {
      params.BrandId = selectedBrand.brandId;
    }
    if (activeTab !== "all" && activeTab !== "unscheduled") {
      params.Status = TAB_TO_STATUS[activeTab];
    }
    if (selectedPlatform !== "all") {
      params.Platform = selectedPlatform;
    }
    const contentType = CONTENT_TYPE_MAP[selectedType];
    if (contentType !== undefined) {
      params.ContentType = contentType;
    }
    // Scheduled tab - always ascending (whenToPublish) to show upcoming posts in chronological order
    // All/other tabs - respect user's sort selection (newest: whenToPublishDesc, oldest: whenToPublish)
    params.OrderBy =
      activeTab === "scheduled" ? "whenToPublish" : sortBy === "newest" ? "whenToPublishDesc" : "whenToPublish";
    return params;
  }, [selectedBrand?.brandId, activeTab, selectedPlatform, selectedType, sortBy]);

  // --- Data fetching ---
  const schedulerSource = useAishaSchedulers(isBrandReady ? apiParams : undefined, isBrandReady && !isUnscheduledTab);

  // --- Accumulation ---
  const {
    items: schedulerItems,
    hasMore: hasMoreScheduled,
    isInitialLoading: isScheduledLoading,
    isLoadingMore: isScheduledLoadingMore,
    loadMore: onLoadMoreScheduled,
    reset: resetScheduler,
    removeItem: removeSchedulerItem,
    updateItem: updateSchedulerItem,
  } = useAccumulatedPages({
    source: {
      data: schedulerSource.data,
      pagination: schedulerSource.pagination,
      isLoading: schedulerSource.isLoading,
      handlePageChange: schedulerSource.handlePageChange,
    },
    getItemId: getSchedulerId,
    resetKey: apiParams,
    compareFn: schedulerCompareFn,
  });

  // --- Detail sheet state ---
  const [selectedPost, setSelectedPost] = useState<AishaScheduler | null>(null);

  const onPostClick = useCallback((post: AishaScheduler) => {
    setSelectedPost(post);
  }, []);

  const onDetailSheetClose = useCallback(() => {
    setSelectedPost(null);
  }, []);

  // --- Edit modal state ---
  const [editTarget, setEditTarget] = useState<AishaScheduler | null>(null);
  const editTargetIdRef = useRef<number | null>(null);

  const onEditScheduler = useCallback((post: AishaScheduler) => {
    setEditTarget(post);
    editTargetIdRef.current = post.bentoSchedulerId;
  }, []);

  const onEditModalClose = useCallback(() => {
    setEditTarget(null);
    editTargetIdRef.current = null;
  }, []);

  // --- Action callbacks ---
  const onDeleteSuccess = useCallback(
    (deletedId?: number) => {
      if (deletedId !== undefined) {
        removeSchedulerItem(deletedId);
      } else {
        resetScheduler();
      }
    },
    [removeSchedulerItem, resetScheduler],
  );

  const onEditSaveSuccess = useCallback(
    (newCaption: string, newMediaUrl?: string) => {
      // Use ref to get the ID before it gets cleared
      const schedulerId = editTargetIdRef.current;
      if (schedulerId) {
        updateSchedulerItem(schedulerId, (post) => ({
          ...post,
          content: {
            ...post.content,
            textContent: newCaption,
            mediaUrl: newMediaUrl ?? post.content?.mediaUrl,
          },
        }));
      }
      setEditTarget(null);
      editTargetIdRef.current = null;
    },
    [updateSchedulerItem],
  );

  return {
    // Filter bar
    activeTab,
    onTabChange,
    selectedPlatform,
    onPlatformChange: setSelectedPlatform,
    selectedType,
    onTypeChange: setSelectedType,
    sortBy,
    onSortChange: setSortBy,

    // Data source selector
    isUnscheduledTab,

    // Scheduled posts
    scheduledPosts: schedulerItems,
    isScheduledLoading,
    isScheduledLoadingMore,
    hasMoreScheduled,
    onLoadMoreScheduled,

    // Detail sheet
    selectedPost,
    selectedPostId: selectedPost?.bentoSchedulerId ?? null,
    onPostClick,
    onDetailSheetClose,
    onDeleteSuccess,

    // Edit modal
    editTarget,
    onEditScheduler,
    onEditModalClose,
    onEditSaveSuccess,
  };
}
