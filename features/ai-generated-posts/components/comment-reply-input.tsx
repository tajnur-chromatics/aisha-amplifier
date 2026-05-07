"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Wand2,
  Send,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Pencil,
  X,
  RefreshCw,
  Trash2,
  Clock,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { parseBackendTimestamp } from "@/utils/date";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  sendReply,
  updateReply,
  regenerateReply,
} from "../../engagement-center/services/aisha-comment.service";
import { deleteCommentReplyOnSocial } from "@/services/social-content-deletion.service";

interface CommentReplyInputProps {
  commentId: number;
  existingAiReply?: string | null;
  isReplyPublished?: boolean;
  publishedReply?: string | null;
  scheduledPublishTime?: string | null;
  onReplySuccess?: () => void;
}

type RegenerateAction = "ai-reply" | "regenerate" | null;

export function CommentReplyInput({
  commentId,
  existingAiReply,
  isReplyPublished,
  publishedReply,
  scheduledPublishTime,
  onReplySuccess,
}: CommentReplyInputProps) {
  // Pre-populate with AI reply if available and not yet published
  const [replyText, setReplyText] = useState(
    !isReplyPublished && existingAiReply ? existingAiReply : "",
  );
  const [isEditing, setIsEditing] = useState(false);
  const [activeAction, setActiveAction] = useState<RegenerateAction>(null);
  // Optimistic update: store the submitted reply locally
  const [optimisticReply, setOptimisticReply] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showOverrideMode, setShowOverrideMode] = useState(false);

  // Check if there's a scheduled reply (not yet published)
  const hasScheduledReply =
    !isReplyPublished && scheduledPublishTime && existingAiReply;

  const formatScheduledTime = (
    timestamp: string | null | undefined,
  ): string => {
    if (!timestamp || timestamp.trim() === "") {
      return "Unknown time";
    }
    try {
      const date = parseBackendTimestamp(timestamp);
      if (isNaN(date.getTime())) {
        return "Unknown time";
      }
      return formatDistanceToNow(date, { addSuffix: true });
    } catch {
      return "Unknown time";
    }
  };

  const queryClient = useQueryClient();

  const replyMutation = useMutation({
    mutationFn: ({ id, reply }: { id: number; reply: string }) =>
      isReplyPublished ? updateReply(id, reply) : sendReply(id, reply),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments-infinite"] });
      toast.success(
        isReplyPublished || optimisticReply
          ? "Reply updated successfully!"
          : "Reply sent successfully!",
        {
          description: "Your reply has been posted to the comment.",
        },
      );
      setReplyText("");
      setIsEditing(false);
      setShowOverrideMode(false);
      onReplySuccess?.();
    },
  });

  const regenerateMutation = useMutation({
    mutationFn: (id: number) => regenerateReply(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments-infinite"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteCommentReplyOnSocial(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments-infinite"] });
      toast.success("Reply deleted successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete reply",
      );
    },
  });

  const replyToComment = (id: number, reply: string) =>
    replyMutation.mutateAsync({ id, reply });
  const regenerateCommentReply = (id: number) =>
    regenerateMutation.mutateAsync(id);
  const isUpdating = replyMutation.isPending;
  const deleteCommentReply = deleteMutation.mutateAsync;
  const isDeletingReply = deleteMutation.isPending;

  const handleDeleteReply = async () => {
    try {
      await deleteCommentReply(commentId);
      setOptimisticReply(null);
      setShowDeleteDialog(false);
    } catch {
      // Error handled by hook
      setShowDeleteDialog(false);
    }
  };

  const handleAIReply = async () => {
    // If editing a published reply OR no existing AI reply, always call regenerate API
    if (isEditing || !existingAiReply) {
      setActiveAction("ai-reply");
      try {
        const generatedReply = await regenerateCommentReply(commentId);
        setReplyText(generatedReply);
      } catch {
        toast.error("Failed to generate AI reply");
      } finally {
        setActiveAction(null);
      }
    } else {
      // First time using AI reply on a fresh comment - paste existing AI reply
      setReplyText(existingAiReply);
    }
  };

  const handleRegenerateReply = async () => {
    setActiveAction("regenerate");
    try {
      const generatedReply = await regenerateReply(commentId);
      setReplyText(generatedReply);
    } catch {
      toast.error("Failed to regenerate AI reply");
    } finally {
      setActiveAction(null);
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) {
      toast.error("Please enter a reply");
      return;
    }

    // Optimistic update: immediately show the reply
    const submittedReply = replyText.trim();
    const wasEditing = isEditing;
    setOptimisticReply(submittedReply);
    setIsEditing(false);

    try {
      await replyToComment(commentId, submittedReply);
    } catch (error: unknown) {
      // Revert optimistic update on error
      setOptimisticReply(null);
      // Only restore edit mode if we were editing a published reply
      if (wasEditing) {
        setIsEditing(true);
      }
      const errorMessage =
        error instanceof Error ? error.message : "Failed to send reply";
      toast.error(errorMessage);
    }
  };

  const handleCancelEdit = () => {
    setReplyText("");
    setIsEditing(false);
  };

  // Display reply: use optimistic reply if available, otherwise use published reply from props
  const displayReply = optimisticReply || (isReplyPublished && publishedReply);

  // Show published reply if already replied and not editing
  // Check displayReply exists (either optimistic or from API)
  if (displayReply && !isEditing) {
    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
          <span className="font-medium text-base leading-none tracking-normal text-center text-green-700 dark:text-green-400">
            Reply Published
          </span>
        </div>

        {/* Published Reply Text */}
        <div className="w-full min-h-24.75 p-3.5 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
          <p className="text-sm font-normal leading-[150%] tracking-normal text-gray-700 dark:text-slate-300">
            {displayReply}
          </p>
        </div>

        {/* Status Badge and Actions */}
        <div className="flex items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium">
            <CheckCircle2 className="h-3 w-3" />
            Replied
          </span>
          <Button
            onClick={() => setShowDeleteDialog(true)}
            variant="ghost"
            size="sm"
            className="gap-1.5 rounded-full px-3 py-1.5 h-auto text-xs font-medium bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-400"
            disabled={isDeletingReply}
          >
            {isDeletingReply ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Trash2 className="h-3 w-3" />
            )}
            Delete
          </Button>
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Reply</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this reply? This action cannot
                be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteReply}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    );
  }

  // Show scheduled reply if there's a scheduled AI reply and not in override mode
  if (hasScheduledReply && !showOverrideMode) {
    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-center gap-2">
          <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <span className="font-medium text-base leading-none tracking-normal text-center text-amber-700 dark:text-amber-400">
            AI Reply Scheduled
          </span>
        </div>

        {/* Scheduled Time */}
        <div className="text-center text-sm text-amber-600 dark:text-amber-400">
          Will be published {formatScheduledTime(scheduledPublishTime)}
        </div>

        {/* Scheduled Reply Text */}
        <div className="w-full min-h-24.75 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <p className="text-sm font-normal leading-[150%] tracking-normal text-gray-700 dark:text-slate-300">
            {existingAiReply}
          </p>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-center">
          <Button
            onClick={() => setShowOverrideMode(true)}
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-full px-3 py-1.5 h-auto text-xs font-medium bg-[#1F263E] dark:bg-white text-white dark:text-black hover:bg-[#343D56] dark:hover:bg-gray-200"
          >
            <Send className="h-3 w-3" />
            Send Custom Reply Instead
          </Button>
          <Button
            onClick={() => setShowDeleteDialog(true)}
            variant="ghost"
            size="sm"
            className="gap-1.5 rounded-full px-3 py-1.5 h-auto text-xs font-medium bg-red-600 hover:bg-red-700 text-white"
            disabled={isDeletingReply}
          >
            {isDeletingReply ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Trash2 className="h-3 w-3" />
            )}
            Delete Reply
          </Button>
          <Button
            onClick={() => setShowDeleteDialog(true)}
            variant="ghost"
            size="sm"
            className="gap-1.5 rounded-full px-3 py-1.5 h-auto text-xs font-medium bg-red-600 hover:bg-red-700 text-white"
            disabled={isDeletingReply}
          >
            {isDeletingReply ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Trash2 className="h-3 w-3" />
            )}
            Delete Reply
          </Button>
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Reply</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this reply? This action cannot
                be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteReply}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    );
  }

  // Show edit mode UI when editing a published reply
  if (isEditing) {
    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-center gap-2">
          <Pencil className="h-4 w-4 text-gray-700 dark:text-slate-300" />
          <span className="font-medium text-base leading-none tracking-normal text-center text-gray-700 dark:text-slate-300">
            Edit Reply
          </span>
        </div>

        {/* Text Area */}
        <Textarea
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Edit your reply"
          className="w-full min-h-24.75 resize-none p-3.5 rounded-xl bg-[#B1BFDA33] border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
        />

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={handleAIReply}
            className="gap-2 rounded-full bg-black hover:bg-black/90 text-white"
            size="sm"
            disabled={activeAction !== null}
          >
            {activeAction === "ai-reply" ? (
              <Loader2 className="h-4 w-4 text-white animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4 text-white" />
            )}
            <span className="font-medium text-sm leading-[140%] tracking-normal text-white">
              Reply with AI
            </span>
          </Button>
          <Button
            onClick={handleSendReply}
            className="gap-2 rounded-full bg-green-600 hover:bg-green-700 text-white"
            size="sm"
            disabled={isUpdating || activeAction !== null || !replyText.trim()}
          >
            {isUpdating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span className="font-medium text-sm leading-[140%] tracking-normal">
              Update Reply
            </span>
          </Button>
          <Button
            onClick={handleCancelEdit}
            variant="ghost"
            className="gap-2 rounded-full bg-[#FFFFFF8C] hover:bg-[#FFFFFFA0] text-gray-900 dark:text-slate-100"
            size="sm"
          >
            <X className="h-4 w-4" />
            <span className="font-medium text-sm leading-[140%] tracking-normal">
              Cancel
            </span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Warning banner when overriding scheduled reply */}
      {showOverrideMode && hasScheduledReply && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-sm text-amber-700 dark:text-amber-400">
            Sending this reply will replace the scheduled AI reply
          </span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-center gap-2">
        <ArrowLeft className="h-4 w-4 text-gray-700 dark:text-slate-300" />
        <span className="font-medium text-base leading-none tracking-normal text-center text-gray-700 dark:text-slate-300">
          Reply to Comment
        </span>
      </div>

      {/* Text Area */}
      <Textarea
        value={replyText}
        onChange={(e) => setReplyText(e.target.value)}
        placeholder="write your reply"
        className="w-full min-h-24.75 resize-none p-3.5 rounded-xl bg-[#B1BFDA33] border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
      />

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {existingAiReply ? (
          <Button
            onClick={handleRegenerateReply}
            className="gap-2 rounded-full bg-black hover:bg-black/90 text-white"
            size="sm"
            disabled={activeAction !== null}
          >
            {activeAction === "regenerate" ? (
              <Loader2 className="h-4 w-4 text-white animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 text-white" />
            )}
            <span className="font-medium text-sm leading-[140%] tracking-normal text-white">
              Regenerate
            </span>
          </Button>
        ) : (
          <Button
            onClick={handleAIReply}
            className="gap-2 rounded-full bg-black hover:bg-black/90 text-white"
            size="sm"
            disabled={activeAction !== null}
          >
            {activeAction === "ai-reply" ? (
              <Loader2 className="h-4 w-4 text-white animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4 text-white" />
            )}
            <span className="font-medium text-sm leading-[140%] tracking-normal text-white">
              AI Reply
            </span>
          </Button>
        )}
        <Button
          onClick={handleSendReply}
          className="gap-2 rounded-full bg-white/35 dark:bg-white/20 hover:bg-[#FFFFFFA0] text-gray-900 dark:text-slate-100"
          size="sm"
          disabled={isUpdating || activeAction !== null || !replyText.trim()}
        >
          {isUpdating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span className="font-medium text-sm leading-[140%] tracking-normal">
            Send Reply
          </span>
        </Button>
        {/* Cancel button when in override mode */}
        {showOverrideMode && (
          <Button
            onClick={() => {
              setShowOverrideMode(false);
              setReplyText("");
            }}
            variant="ghost"
            className="gap-2 rounded-full bg-[#FFFFFF8C] hover:bg-[#FFFFFFA0] text-gray-900 dark:text-slate-100"
            size="sm"
          >
            <X className="h-4 w-4" />
            <span className="font-medium text-sm leading-[140%] tracking-normal">
              Cancel
            </span>
          </Button>
        )}
      </div>
    </div>
  );
}
