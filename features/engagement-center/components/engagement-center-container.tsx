"use client";

import { useQuery } from "@tanstack/react-query";
import { Filter } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useConnectedPages } from "@/features/brand/hooks";
import { useBulkDeleteReplies, useBulkMarkRead } from "@/features/engagement-center/hooks/use-bulk-operation";
// New Hooks and Components
import { useEngagementFilters } from "@/features/engagement-center/hooks/use-engagement-filters";
import { useEngagementSelection } from "@/features/engagement-center/hooks/use-engagement-selection";
import {
  FilterState,
  ReplyStatus,
  StatusFilter,
  UserCommentOnSocialParams,
} from "@/features/engagement-center/types/aisha-comment-types";
import { getDateRangeParams } from "@/features/engagement-center/utils/date-utils";
import { useTikTokConnectionStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-connection-status";
import { cn } from "@/lib/utils";
import { useCommentCounts } from "../hooks/use-comment-counts";
import { useComments } from "../hooks/use-comments";
import { getComments } from "../services/aisha-comment.service";
import { CommentDetails } from "./comment-details";
import { CommentsList } from "./comments-list";
import { FilterSection } from "./filter-section";
import { MobileSheets } from "./mobile-sheets";
import { SelectionBar } from "./selection-bar";

export function EngagementCenterContainer() {
  const searchParam = useSearchParams();
  const params = useParams();
  const brandId = Number(params.brandId);
  // Mobile Filter Sheet State (Local UI state)
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Custom Hooks
  const {
    searchQuery,
    sortBy,
    statusFilter,
    filters,
    handleResetFilters,
    handleStatusTabChange,
    handleSearchChange,
    handleSortChange,
    handleFiltersChange,
  } = useEngagementFilters();

  // Build API Params from Filters
  const apiParams = useMemo((): UserCommentOnSocialParams => {
    const params: UserCommentOnSocialParams = {
      BrandId: brandId,
    };

    if (filters.platform) params.Platform = filters.platform;
    if (filters.sentiment) params.Sentiment = filters.sentiment;
    if (filters.contentType !== null) params.ContentType = filters.contentType;

    // Status filter (tabs → API params)
    const activeStatus = statusFilter ?? filters.status;
    if (activeStatus === "Unread") params.IsRead = false;
    else if (activeStatus === "Awaiting") params.IsCritical = true;
    else if (activeStatus === "AI replied") params.ReplyStatus = ReplyStatus.ReplyPublished;
    else if (activeStatus === "Done") params.IsRead = true;
    else if (activeStatus === "Escalated") params.ReplyStatus = ReplyStatus.Escalated;

    // Date range
    const dateParams = getDateRangeParams(
      filters.dateRange,
      filters.customDateRange.startDate,
      filters.customDateRange.endDate,
    );
    if (dateParams.StartDate) params.StartDate = dateParams.StartDate;
    if (dateParams.EndDate) params.EndDate = dateParams.EndDate;

    return params;
  }, [filters, statusFilter, brandId]);

  // count API Params from Filters
  const apiCountParams = useMemo((): UserCommentOnSocialParams => {
    const params: UserCommentOnSocialParams = {
      BrandId: brandId,
    };

    if (filters.platform) params.Platform = filters.platform;
    if (filters.sentiment) params.Sentiment = filters.sentiment;
    if (filters.contentType !== null) params.ContentType = filters.contentType;

    // Date range
    const dateParams = getDateRangeParams(
      filters.dateRange,
      filters.customDateRange.startDate,
      filters.customDateRange.endDate,
    );
    if (dateParams.StartDate) params.StartDate = dateParams.StartDate;
    if (dateParams.EndDate) params.EndDate = dateParams.EndDate;

    return params;
  }, [filters, brandId]);

  // Fetch Tab Counts
  const { tabCounts, isCountsLoading } = useCommentCounts(apiCountParams);

  // Fetch connected platforms
  const { data: connectedPages, isLoading: isLoadingPages } = useConnectedPages(brandId);
  const { data: tikTokStatus, isLoading: isLoadingTikTok } = useTikTokConnectionStatus();

  // Returns undefined while either query is still in flight so PlatformFilter
  // knows to render all buttons as disabled rather than flashing "Connect".
  const connectedPlatforms = useMemo(() => {
    if (isLoadingPages || isLoadingTikTok) return undefined;

    const platforms = new Set<string>();

    const hasFacebook = connectedPages?.some((token) =>
      token.connectedPages?.some((page) => page.isConnected && page.loginMethod !== "instagram"),
    );
    if (hasFacebook) platforms.add("Facebook");

    const hasInstagram = connectedPages?.some((token) =>
      token.connectedPages?.some((page) => page.isConnected && page.instagramUserId),
    );
    if (hasInstagram) platforms.add("Instagram");

    if (tikTokStatus?.isConnected) platforms.add("TikTok");

    return platforms;
  }, [connectedPages, tikTokStatus, isLoadingPages, isLoadingTikTok]);

  // Fetch Comments
  const {
    comments,
    threadMap,
    isLoading,
    isError,
    isFetchingNextPage,
    totalLoaded,
    totalAvailable,
    loadMore,
    hasMore,
  } = useComments({
    initialParams: apiParams,
    pageSize: 20,
  });

  // Client-side sorting (API doesn't support SortBy/SortOrder)
  const sortedComments = useMemo(() => {
    const sorted = [...comments];
    if (sortBy === "oldest") {
      sorted.sort((a, b) => new Date(a.commentedOnUtc).getTime() - new Date(b.commentedOnUtc).getTime());
    } else {
      sorted.sort((a, b) => new Date(b.commentedOnUtc).getTime() - new Date(a.commentedOnUtc).getTime());
    }
    return sorted;
  }, [comments, sortBy]);

  // Selection Hook (Needs comments for calculating Select All)
  const {
    selectedCommentId,
    setSelectedCommentId,
    isDetailsOpen,
    setIsDetailsOpen,
    selectedCommentIds,
    setSelectedCommentIds,
    handleCommentClick,
    handleSelectAll,
    handleCommentSelectChange,
    handleCancelSelection,
  } = useEngagementSelection({ comments: sortedComments });

  // Handle URL Params
  // biome-ignore lint/correctness/useExhaustiveDependencies: handlers are defined later in this component and are stable
  useEffect(() => {
    const detailsCommentId = searchParam.get("details");
    const tab = searchParam.get("tab");
    if (tab) {
      handleStatusTabChangeAndSelection(null);
    }
    if (detailsCommentId) {
      handleCommentClick(Number(detailsCommentId));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParam, sortedComments]);

  // Bulk Operation Hooks
  const { mutate: bulkDeleteReplies, isPending: isDeleting } = useBulkDeleteReplies();
  const { mutate: bulkMarkRead, isPending: isMarkingAsDone } = useBulkMarkRead();

  // Total comment count (unfiltered) for sidebar display
  const { data: totalCountData } = useQuery({
    queryKey: ["comments-total-count"],
    queryFn: () => getComments({ PageSize: 1, BrandId: brandId }),
    staleTime: 60000,
  });
  const totalCommentsCount = totalCountData?.pagination.totalItems ?? 0;

  // Calculated Values
  const isAllSelected = sortedComments.length > 0 && selectedCommentIds.size === sortedComments.length;
  const isSelectionMode = selectedCommentIds.size > 0;

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.platform !== null) count++;
    if (filters.profiles.length > 0) count++;
    if (filters.sentiment !== null) count++;
    if (filters.status !== null) count++;
    if (filters.contentType !== null) count++;
    if (filters.dateRange !== "all-time") count++;
    return count;
  }, [filters]);

  // Get selected comment data for details panel
  const selectedComment = useMemo(() => {
    if (!selectedCommentId) return null;
    return sortedComments.find((c) => c.bentoCommentId === selectedCommentId) || null;
  }, [selectedCommentId, sortedComments]);

  // Wrap reset to also clear selection and search
  const handleResetFiltersAndSelection = useCallback(() => {
    handleResetFilters();
    setSelectedCommentIds(new Set());
  }, [handleResetFilters, setSelectedCommentIds]);

  // Wrap status change to clear selection
  const handleStatusTabChangeAndSelection = useCallback(
    (status: StatusFilter | null) => {
      handleStatusTabChange(status);
      setSelectedCommentIds(new Set());
    },
    [handleStatusTabChange, setSelectedCommentIds],
  );

  // Wrap search change to clear selection
  const handleSearchChangeAndSelection = useCallback(
    (query: string) => {
      handleSearchChange(query);
      setSelectedCommentIds(new Set());
    },
    [handleSearchChange, setSelectedCommentIds],
  );

  // Wrap filters change to clear selection
  const handleFiltersChangeAndSelection = useCallback(
    (newFilters: FilterState) => {
      handleFiltersChange(newFilters);
      setSelectedCommentIds(new Set());
    },
    [handleFiltersChange, setSelectedCommentIds],
  );

  // Close details panel (deselect comment)
  const handleCloseDetails = useCallback(() => {
    setSelectedCommentId(null);
    setIsDetailsOpen(false);
  }, [setSelectedCommentId, setIsDetailsOpen]);

  const handleMarkAsDone = useCallback(() => {
    const commentIds = Array.from(selectedCommentIds);
    bulkMarkRead(
      { commentIds, isRead: true },
      {
        onSuccess: () => {
          toast.success(`${commentIds.length} comment${commentIds.length > 1 ? "s" : ""} marked as done`);
          setSelectedCommentIds(new Set());
        },
        onError: () => {
          toast.error("Failed to mark comments as done. Please try again.");
        },
      },
    );
  }, [selectedCommentIds, bulkMarkRead, setSelectedCommentIds]);

  const handleDelete = useCallback(() => {
    const commentIds = Array.from(selectedCommentIds);
    bulkDeleteReplies(commentIds, {
      onSuccess: () => {
        toast.success(`Replies deleted for ${commentIds.length} comment${commentIds.length > 1 ? "s" : ""}`);
        setSelectedCommentIds(new Set());
      },
      onError: () => {
        toast.error("Failed to delete replies. Please try again.");
      },
    });
  }, [selectedCommentIds, bulkDeleteReplies, setSelectedCommentIds]);

  const mobileFilterButton = (
    <Button
      variant="outline"
      size="sm"
      className="xl:hidden relative flex items-center gap-2 rounded-full border-gray-200 dark:border-gray-700"
      onClick={() => setIsFilterOpen(true)}
    >
      <Filter className="w-4 h-4" />
      <span>Filter</span>
      {activeFilterCount > 0 && (
        <span className="min-w-5 h-5 px-1.5 flex items-center justify-center rounded-full bg-primary text-white text-xs font-medium">
          {activeFilterCount}
        </span>
      )}
    </Button>
  );

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col">
      {/* Desktop Bulk Action Bar - Above main content */}
      {isSelectionMode && (
        <SelectionBar
          selectedCount={selectedCommentIds.size}
          isAllSelected={isAllSelected}
          onCancelSelection={handleCancelSelection}
          onSelectAll={handleSelectAll}
          onMarkAsDone={handleMarkAsDone}
          onDelete={handleDelete}
          isMarkingAsDone={isMarkingAsDone}
          isDeleting={isDeleting}
        />
      )}

      {/* Main Content Area */}
      <div
        className={cn(
          "flex-1 flex overflow-hidden bg-white/80 dark:bg-white/10",
          isSelectionMode ? "rounded-b-xl rounded-t-xl lg:rounded-t-none" : "rounded-xl",
        )}
      >
        {/* LEFT: Filter Section - Hidden on mobile/tablet, visible on xl+ */}
        <aside className="hidden xl:block w-[20%] min-w-64 max-w-80 border-r border-gray-200 dark:border-muted overflow-y-auto">
          <FilterSection
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onResetFilters={handleResetFilters}
            commentsCount={totalCommentsCount}
            showStatusTabs={true}
            statusFilter={statusFilter}
            onStatusFilterChange={handleStatusTabChangeAndSelection}
            tabCounts={tabCounts}
            isCountsLoading={isCountsLoading}
            connectedPlatforms={connectedPlatforms}
          />
        </aside>

        {/* MIDDLE: Comments List */}
        <main className="flex-1 xl:border-r lg:border-gray-200 dark:lg:border-muted overflow-hidden min-w-0">
          <CommentsList
            comments={sortedComments}
            threadMap={threadMap}
            isLoading={isLoading}
            isError={isError}
            isFetchingNextPage={isFetchingNextPage}
            hasMore={hasMore}
            totalLoaded={totalLoaded}
            totalAvailable={totalAvailable}
            onLoadMore={loadMore}
            onCommentClick={handleCommentClick}
            selectedCommentId={selectedCommentId}
            // Search & Sort
            searchQuery={searchQuery}
            onSearchChange={handleSearchChangeAndSelection}
            sortBy={sortBy}
            onSortChange={handleSortChange}
            // Status tabs
            statusFilter={statusFilter}
            onStatusFilterChange={handleStatusTabChangeAndSelection}
            // Tab counts
            tabCounts={tabCounts}
            isCountsLoading={isCountsLoading}
            // Bulk selection
            selectedCommentIds={selectedCommentIds}
            isAllSelected={isAllSelected}
            onSelectAll={handleSelectAll}
            onCommentSelectChange={handleCommentSelectChange}
            onMarkAsDone={handleMarkAsDone}
            onDelete={handleDelete}
            onCancelSelection={handleCancelSelection}
            isMarkingAsDone={isMarkingAsDone}
            isDeleting={isDeleting}
            // Mobile filter button
            mobileFilterButton={mobileFilterButton}
            activeFilterCount={activeFilterCount}
          />
        </main>

        {/* RIGHT: Comment Details */}
        <aside className="hidden xl:block xl:w-[40%] min-w-72 max-w-[550px] overflow-y-auto">
          <CommentDetails
            comment={selectedComment}
            commentId={selectedCommentId}
            threadMap={threadMap}
            onClose={handleCloseDetails}
          />
        </aside>
      </div>

      <MobileSheets
        isDetailsOpen={isDetailsOpen}
        setIsDetailsOpen={setIsDetailsOpen}
        selectedComment={selectedComment}
        selectedCommentId={selectedCommentId}
        threadMap={threadMap}
        isFilterOpen={isFilterOpen}
        setIsFilterOpen={setIsFilterOpen}
        filters={filters}
        onFiltersChange={handleFiltersChangeAndSelection}
        onResetFilters={handleResetFiltersAndSelection}
        commentsCount={totalCommentsCount}
        connectedPlatforms={connectedPlatforms}
      />
    </div>
  );
}
