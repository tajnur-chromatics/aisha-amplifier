"use client";

import { useState, useCallback } from "react";
import { useQueryClient, InfiniteData } from "@tanstack/react-query";
import {
  PaginatedUserCommentsResponse,
  UserCommentOnSocialAPI,
} from "@/features/engagement-center/types/aisha-comment-types";
import { markAsRead } from "@/features/engagement-center/services/aisha-comment.service";

interface UseEngagementSelectionProps {
  comments: UserCommentOnSocialAPI[];
}

export function useEngagementSelection({
  comments,
}: UseEngagementSelectionProps) {
  const queryClient = useQueryClient();

  // UI State
  const [selectedCommentId, setSelectedCommentId] = useState<number | null>(
    null
  );
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedCommentIds, setSelectedCommentIds] = useState<Set<number>>(
    new Set()
  );

  const handleCommentClick = useCallback(
    (id: number) => {
      setSelectedCommentId(id);
      // Only open sheet on mobile
      if (typeof window !== "undefined" && window.innerWidth <= 1024) {
        setIsDetailsOpen(true);
      }

      // Mark as read in the background — optimistic cache update only (no invalidation)
      const comment = comments.find((c) => c.bentoCommentId === id);
      if (comment && !comment.isRead) {
        // Optimistically update the comment in cache
        queryClient.setQueriesData<InfiniteData<PaginatedUserCommentsResponse>>(
          { queryKey: ["comments-infinite"] },
          (old) => {
            if (!old) return old;
            return {
              ...old,
              pages: old.pages.map((page) => ({
                ...page,
                data: page.data.map((c) =>
                  c.bentoCommentId === id ? { ...c, isRead: true } : c
                ),
              })),
            };
          }
        );
        // Fire API call in background
        markAsRead(id, true).catch(() => {
          queryClient.invalidateQueries({ queryKey: ["comments-infinite"] });
        });
      }
    },
    [comments, queryClient]
  );

  const handleSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        setSelectedCommentIds(
          new Set(comments.map((c) => c.bentoCommentId))
        );
      } else {
        setSelectedCommentIds(new Set());
      }
    },
    [comments]
  );

  const handleCommentSelectChange = useCallback(
    (commentId: number, checked: boolean) => {
      setSelectedCommentIds((prev) => {
        const newSet = new Set(prev);
        if (checked) {
          newSet.add(commentId);
        } else {
          newSet.delete(commentId);
        }
        return newSet;
      });
    },
    []
  );

  const handleCancelSelection = useCallback(() => {
    setSelectedCommentIds(new Set());
  }, []);

  return {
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
  };
}