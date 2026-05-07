"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  markAsRead,
  sendReply,
  updateReply,
  regenerateReply as regenerateReplyService,
} from "../services/aisha-comment.service";
import { deleteCommentReplyOnSocial } from "@/services/social-content-deletion.service";
import { QUERY_KEYS_TO_INVALIDATE } from "../utils/constants";

interface UseUpdateUserCommentOptions {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export const useUpdateUserComment = ({
  onSuccess,
  onError,
}: UseUpdateUserCommentOptions = {}) => {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    QUERY_KEYS_TO_INVALIDATE.forEach((key) =>
      queryClient.invalidateQueries({ queryKey: [key] })
    );
  };

  // Mark as read/unread
  const markAsReadMutation = useMutation({
    mutationFn: ({ commentId, isRead }: { commentId: number; isRead: boolean }) =>
      markAsRead(commentId, isRead),
    onSuccess: () => {
      invalidateAll();
      onSuccess?.();
    },
    onError: (error: Error) => onError?.(error),
  });

  // Send reply (POST)
  const replyMutation = useMutation({
    mutationFn: ({ commentId, reply }: { commentId: number; reply: string }) =>
      sendReply(commentId, reply),
    onSuccess: () => {
      invalidateAll();
      onSuccess?.();
    },
    onError: (error: Error) => onError?.(error),
  });

  // Update reply (PUT)
  const updateReplyMutation = useMutation({
    mutationFn: ({ commentId, reply }: { commentId: number; reply: string }) =>
      updateReply(commentId, reply),
    onSuccess: () => {
      invalidateAll();
      onSuccess?.();
    },
    onError: (error: Error) => onError?.(error),
  });

  // Delete reply (DELETE)
  const deleteReplyMutation = useMutation({
    mutationFn: (commentId: number) => deleteCommentReplyOnSocial(commentId),
    onSuccess: () => {
      invalidateAll();
      onSuccess?.();
    },
    onError: (error: Error) => onError?.(error),
  });

  // Regenerate AI reply
  const regenerateReplyMutation = useMutation({
    mutationFn: (commentId: number) => regenerateReplyService(commentId),
    onSuccess: () => invalidateAll(),
    onError: (error: Error) => onError?.(error),
  });

  return {
    markAsRead: (commentId: number, isRead: boolean = true) =>
      markAsReadMutation.mutateAsync({ commentId, isRead }),

    replyToComment: (commentId: number, reply: string) =>
      replyMutation.mutateAsync({ commentId, reply }),

    updateComment: (commentId: number, reply: string) =>
      updateReplyMutation.mutateAsync({ commentId, reply }),

    deleteReply: (commentId: number) =>
      deleteReplyMutation.mutateAsync(commentId),

    regenerateReply: (commentId: number) =>
      regenerateReplyMutation.mutateAsync(commentId),

    isUpdating:
      markAsReadMutation.isPending ||
      replyMutation.isPending ||
      updateReplyMutation.isPending,

    isDeleting: deleteReplyMutation.isPending,

    isRegenerating: regenerateReplyMutation.isPending,

    error:
      markAsReadMutation.error ||
      replyMutation.error ||
      updateReplyMutation.error,
  };
};
