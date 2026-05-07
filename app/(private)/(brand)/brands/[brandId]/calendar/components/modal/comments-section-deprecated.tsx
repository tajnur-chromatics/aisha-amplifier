// Reason for Deprecation 
// this modal has been using in unified-post-modal.tsx
// Check that for deprecation reason

"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useComments } from "@/features/engagement-center/hooks/use-comments";
import { markAsReviewedCritical } from "@/features/engagement-center/services/aisha-comment.service";
import {
  deleteCommentOnSocial,
  deleteCommentReplyOnSocial,
} from "@/services/social-content-deletion.service";
import {
  DeleteCommentDialog,
  DeleteCommentType,
} from "@/features/ai-generated-posts/components/delete-comment-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { CommentsSectionProps } from "../../utils/comment-utils";
import { PLATFORM_AVATAR_STYLES } from "../../utils/comment-utils";
import { CommentItem } from "./comment-item-deprecated";
import { getErrorMessage } from "@/utils/error";

// ─── Component ─────────────────────────────────────────────────────────────────

export function CommentsSection({
  platform,
  postId,
  isOpen,
  displayUsername,
  userInitial,
  supportsCriticalReview = false,
  useBubbleStyle = false,
}: CommentsSectionProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteType, setDeleteType] = useState<DeleteCommentType>("comment");
  const [selectedCommentId, setSelectedCommentId] = useState<number | null>(
    null,
  );
  const [replyingToCommentId, setReplyingToCommentId] = useState<number | null>(
    null,
  );

  const { comments, isLoading, isError, loadMore, hasMore } = useComments({
    initialParams: { PostId: postId ?? undefined },
    enabled: isOpen && !!postId,
  });

  const queryClient = useQueryClient();

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: number) => deleteCommentOnSocial(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments-infinite"] });
      toast.success("Comment deleted successfully");
    },
    onError: (error: unknown) => {
      const errorMessage = getErrorMessage(error);
      toast.error(errorMessage);
    },
  });

  const deleteAiReplyMutation = useMutation({
    mutationFn: (commentId: number) => deleteCommentReplyOnSocial(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments-infinite"] });
      toast.success("Reply deleted successfully");
    },
    onError: (error: unknown) => {
      const errorMessage = getErrorMessage(error);
      toast.error(errorMessage);
    },
  });

  const markReviewedMutation = useMutation({
    mutationFn: ({
      commentId
    }: {
      commentId: number;
      isReviewed: boolean;
    }) => markAsReviewedCritical(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments-infinite"] });
    },
  });

  const handleDeleteComment = (commentId: number) => {
    setSelectedCommentId(commentId);
    setDeleteType("comment");
    setDeleteDialogOpen(true);
  };

  const handleDeleteAiReply = (commentId: number) => {
    setSelectedCommentId(commentId);
    setDeleteType("ai-reply");
    setDeleteDialogOpen(true);
  };

  const handleCancelScheduledReply = (commentId: number) => {
    setSelectedCommentId(commentId);
    setDeleteType("scheduled-reply");
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedCommentId) return;
    try {
      if (deleteType === "comment") {
        await deleteCommentMutation.mutateAsync(selectedCommentId);
      } else {
        await deleteAiReplyMutation.mutateAsync(selectedCommentId);
      }
      setDeleteDialogOpen(false);
      setSelectedCommentId(null);
    } catch {
      // Error handled by mutation onError
    }
  };

  const handleMarkReviewed = (commentId: number, isReviewed: boolean) => {
    markReviewedMutation.mutate({ commentId, isReviewed });
  };

  const isDeletingComment =
    deleteCommentMutation.isPending || deleteAiReplyMutation.isPending;

  const ownerAvatarClass =
    PLATFORM_AVATAR_STYLES[platform] || PLATFORM_AVATAR_STYLES.instagram;

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-4">
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-neutral-500" />
        </div>
      )}

      {isError && (
        <div className="text-center py-8 text-neutral-500 dark:text-neutral-400 text-sm">
          Failed to load comments. Please try again.
        </div>
      )}

      {!isLoading && !isError && comments.length === 0 && (
        <div className="text-center py-8 text-neutral-500 dark:text-neutral-400 text-sm">
          No comments yet.
        </div>
      )}

      {!isLoading &&
        !isError &&
        comments.map((comment) => (
          <CommentItem
            key={comment.bentoCommentId}
            comment={comment}
            ownerAvatarClass={ownerAvatarClass}
            displayUsername={displayUsername}
            userInitial={userInitial}
            supportsCriticalReview={supportsCriticalReview}
            useBubbleStyle={useBubbleStyle}
            isReplyingTo={replyingToCommentId === comment.bentoCommentId}
            isMarkReviewedPending={markReviewedMutation.isPending}
            onReplyClick={setReplyingToCommentId}
            onReplySuccess={() => setReplyingToCommentId(null)}
            onDeleteComment={handleDeleteComment}
            onDeleteAiReply={handleDeleteAiReply}
            onCancelScheduledReply={handleCancelScheduledReply}
            onMarkReviewed={handleMarkReviewed}
          />
        ))}

      {/* Load More Button */}
      {hasMore && !isLoading && (
        <div className="flex justify-center pt-4">
          <Button
            variant="outline"
            onClick={loadMore}
            size="sm"
            className="w-full"
          >
            Load More Comments
          </Button>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteCommentDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
        type={deleteType}
        isDeleting={isDeletingComment}
      />
    </div>
  );
}
