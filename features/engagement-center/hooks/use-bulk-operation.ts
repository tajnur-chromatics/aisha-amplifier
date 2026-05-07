"use client";

import { useMutation, useQueryClient, InfiniteData } from "@tanstack/react-query";
import {
  bulkDeleteReplies,
  bulkMarkAsRead,
} from "@/features/engagement-center/services/aisha-comment.service";
import {
  PaginatedUserCommentsResponse,
} from "../types/aisha-comment-types";
import { ReplyStatus } from "../types/aisha-comment-types";
import { QUERY_KEYS_TO_INVALIDATE } from "../utils/constants";

export const useBulkDeleteReplies = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentIds: number[]) => bulkDeleteReplies(commentIds),
    onMutate: async (commentIds) => {
      await queryClient.cancelQueries({ queryKey: ["comments-infinite"] });
      await queryClient.cancelQueries({ queryKey: ["comments-by-post"] });

      // Optimistic update for infinite query
      queryClient.setQueriesData<InfiniteData<PaginatedUserCommentsResponse>>(
        { queryKey: ["comments-infinite"] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              data: page.data.map((comment) =>
                commentIds.includes(comment.bentoCommentId)
                  ? { ...comment, reply: "", replyGeneratedOn: null, replyStatus: ReplyStatus.ReplyDeleted }
                  : comment
              ),
            })),
          };
        }
      );
    },
    onSettled: () => {
      QUERY_KEYS_TO_INVALIDATE.forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] })
      );
    },
  });
};

export const useBulkMarkRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentIds, isRead }: { commentIds: number[]; isRead: boolean }) =>
      bulkMarkAsRead(commentIds, isRead),
    onMutate: async ({ commentIds, isRead }) => {
      await queryClient.cancelQueries({ queryKey: ["comments-infinite"] });
      await queryClient.cancelQueries({ queryKey: ["comments-by-post"] });

      // Optimistic update for infinite query
      queryClient.setQueriesData<InfiniteData<PaginatedUserCommentsResponse>>(
        { queryKey: ["comments-infinite"] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              data: page.data.map((comment) =>
                commentIds.includes(comment.bentoCommentId)
                  ? { ...comment, isRead }
                  : comment
              ),
            })),
          };
        }
      );
    },
    onSettled: () => {
      QUERY_KEYS_TO_INVALIDATE.forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] })
      );
    },
  });
};
