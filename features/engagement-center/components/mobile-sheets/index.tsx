"use client";

import { FilterState, UserCommentOnSocialAPI } from "@/features/engagement-center/types/aisha-comment-types";
import type { ThreadMap } from "@/features/engagement-center/utils/thread-utils";
import { CommentDetailsSheet } from "./comment-details-sheet";
import { FilterSheet } from "./filter-sheet";

interface MobileSheetsProps {
  isDetailsOpen: boolean;
  setIsDetailsOpen: (open: boolean) => void;
  selectedComment: UserCommentOnSocialAPI | null;
  selectedCommentId: number | null;
  threadMap: ThreadMap;
  isFilterOpen: boolean;
  setIsFilterOpen: (open: boolean) => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onResetFilters: () => void;
  commentsCount: number;
  connectedPlatforms?: Set<string>;
}

export function MobileSheets({
  isDetailsOpen,
  setIsDetailsOpen,
  selectedComment,
  selectedCommentId,
  threadMap,
  isFilterOpen,
  setIsFilterOpen,
  filters,
  onFiltersChange,
  onResetFilters,
  commentsCount,
  connectedPlatforms,
}: MobileSheetsProps) {
  return (
    <>
      <CommentDetailsSheet
        isDetailsOpen={isDetailsOpen}
        setIsDetailsOpen={setIsDetailsOpen}
        selectedComment={selectedComment}
        selectedCommentId={selectedCommentId}
        threadMap={threadMap}
      />

      <FilterSheet
        isFilterOpen={isFilterOpen}
        setIsFilterOpen={setIsFilterOpen}
        filters={filters}
        onFiltersChange={onFiltersChange}
        onResetFilters={onResetFilters}
        commentsCount={commentsCount}
        connectedPlatforms={connectedPlatforms}
      />
    </>
  );
}
