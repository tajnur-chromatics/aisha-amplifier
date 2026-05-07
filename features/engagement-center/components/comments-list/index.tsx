"use client";

import { Loader2 } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import type { TabCountMap } from "@/features/engagement-center/hooks/use-comment-counts";
import {
  SortOption,
  StatusFilter,
  UserCommentOnSocialAPI,
} from "@/features/engagement-center/types/aisha-comment-types";
import { getReplyCount, type ThreadMap } from "@/features/engagement-center/utils/thread-utils";
import { cn } from "@/lib/utils";
import { COMMENT_TABS } from "../../utils/constants";
import { CommentItem } from "./comment-item";
import { EmptyState } from "./empty-state";
// Extracted components
import { CommentsListHeader } from "./header";
import { LoadingState } from "./loading-state";
import { SelectionHeader } from "./selection-header";

// COMPONENT PROPS

interface CommentsListProps {
  // Data
  comments: UserCommentOnSocialAPI[];
  threadMap: ThreadMap;
  isLoading: boolean;
  isError: boolean;
  isFetchingNextPage: boolean;
  hasMore: boolean;
  totalLoaded: number;
  totalAvailable: number;
  onLoadMore: () => void;

  // Selection
  onCommentClick: (id: number) => void;
  selectedCommentId: number | null;

  // Search & Sort
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;

  // Status tabs
  statusFilter: StatusFilter | null;
  onStatusFilterChange: (status: StatusFilter | null) => void;

  // Bulk selection
  selectedCommentIds: Set<number>;
  isAllSelected: boolean;
  onSelectAll: (checked: boolean) => void;
  onCommentSelectChange: (commentId: number, checked: boolean) => void;
  onMarkAsDone: () => void;
  onDelete: () => void;
  onCancelSelection: () => void;
  isMarkingAsDone: boolean;
  isDeleting: boolean;

  // Tab counts
  tabCounts: TabCountMap | null;
  isCountsLoading: boolean;

  // Mobile filter button (passed from container)
  mobileFilterButton?: React.ReactNode;
  activeFilterCount?: number;
}

// COMMENTS LIST COMPONENT

export function CommentsList({
  comments,
  threadMap,
  isLoading,
  isError,
  isFetchingNextPage,
  hasMore,
  onLoadMore,
  onCommentClick,
  selectedCommentId,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  selectedCommentIds,
  isAllSelected,
  onSelectAll,
  onCommentSelectChange,
  onMarkAsDone,
  onDelete,
  onCancelSelection,
  tabCounts,
  isCountsLoading,
  isMarkingAsDone,
  isDeleting,
  mobileFilterButton,
  activeFilterCount,
}: CommentsListProps) {
  const isSelectionMode = selectedCommentIds.size > 0;

  const currentTab = useMemo(() => {
    if (!statusFilter) return "All";
    return statusFilter;
  }, [statusFilter]);

  const handleTabChange = (value: string) => {
    onStatusFilterChange(value === "All" ? null : (value as StatusFilter));
  };

  return (
    <div className="h-full flex flex-col rounded-t-xl">
      {/* Mobile Selection Mode Header - Only visible on mobile when items selected */}
      {isSelectionMode && (
        <SelectionHeader
          selectedCount={selectedCommentIds.size}
          isAllSelected={isAllSelected}
          onSelectAll={onSelectAll}
          onCancelSelection={onCancelSelection}
          onMarkAsDone={onMarkAsDone}
          onDelete={onDelete}
          isMarkingAsDone={isMarkingAsDone}
          isDeleting={isDeleting}
        />
      )}

      {/* Normal Mode Header - Search Bar (hidden on mobile when selecting) */}
      <div className={cn(isSelectionMode && "hidden")}>
        <CommentsListHeader
          mobileFilterButton={mobileFilterButton}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          currentTab={currentTab}
          onTabChange={handleTabChange}
          tabs={COMMENT_TABS}
          tabCounts={tabCounts}
          isCountsLoading={isCountsLoading}
        />
      </div>

      {/* Comments List */}
      <div className="flex-1 overflow-y-auto flex flex-col">
        {isLoading ? (
          <LoadingState />
        ) : isError ? (
          <EmptyState isError />
        ) : comments.length > 0 ? (
          <>
            {comments.map((comment) => (
              <CommentItem
                key={comment.bentoCommentId}
                comment={comment}
                replyCount={getReplyCount(threadMap, comment.commentId)}
                isSelected={selectedCommentIds.has(comment.bentoCommentId)}
                isActive={selectedCommentId === comment.bentoCommentId}
                onClick={onCommentClick}
                onSelectChange={onCommentSelectChange}
              />
            ))}

            {/* Load More */}
            {hasMore && (
              <div className="flex justify-center py-6">
                <Button variant="outline" onClick={onLoadMore} disabled={isFetchingNextPage} className="min-w-[140px]">
                  {isFetchingNextPage ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    "Load More"
                  )}
                </Button>
              </div>
            )}
          </>
        ) : (
          <EmptyState statusFilter={statusFilter} hasActiveFilters={(activeFilterCount ?? 0) > 0} />
        )}
      </div>
    </div>
  );
}
