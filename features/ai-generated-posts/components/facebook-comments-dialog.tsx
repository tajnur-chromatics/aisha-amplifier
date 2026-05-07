"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { AlertTriangle, CheckCheck, Clock, Loader2, MoreVertical, Trash2, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CommentReplyInput } from "@/features/ai-generated-posts/components/comment-reply-input";
import { DeleteCommentDialog, DeleteCommentType } from "@/features/ai-generated-posts/components/delete-comment-dialog";
import { useDeletePublishedPost } from "@/features/aisha-scheduler/hooks";
import { useComments } from "@/features/engagement-center/hooks/use-comments";
import { markAsReviewedCritical } from "@/features/engagement-center/services/aisha-comment.service";
import { getChildComments } from "@/features/engagement-center/utils/thread-utils";
import type { GeneratorIds } from "@/features/user-comments/types";
import { deleteCommentOnSocial, deleteCommentReplyOnSocial } from "@/services/social-content-deletion.service";
import { parseBackendTimestamp } from "@/utils/date";
import { getErrorMessage } from "@/utils/error";

interface FacebookCommentsDialogProps {
  children?: React.ReactNode;
  getMessage: string | null;
  getTimeDisplay: string | null;
  pageName: string | undefined;
  pageProfilePicUrl?: string;
  mediaUrl: string;
  /** Media type - IMAGE or VIDEO */
  mediaType?: "IMAGE" | "VIDEO";
  /**
   * Generator IDs for the post. Used for:
   * - aiGeneratedPostId: fetching comments and deleting AI posts
   * - customPostGeneratorId: deleting custom posts
   * - customImageGeneratorId: deleting custom images
   * - customReelGeneratorId: deleting custom reels
   *
   * Note: Comments are only available for AI-generated posts because they are tied
   * to the aiGeneratedPostId in the backend. Custom posts do not have comment
   * collection functionality in the current backend implementation.
   */
  generatorIds: GeneratorIds;
  /** Post ID for fetching comments */
  postId?: string | null;
  /** Optional controlled open state */
  open?: boolean;
  /** Optional callback when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Optional override for post deletion (e.g. calendar uses a different endpoint) */
  onDeletePost?: () => void;
  /** Whether the external delete is pending */
  isDeletePostPendingExternal?: boolean;
}

export default function FacebookCommentsDialog({
  children,
  getMessage,
  getTimeDisplay,
  pageName,
  pageProfilePicUrl,
  mediaUrl,
  mediaType = "IMAGE",
  generatorIds,
  postId,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  onDeletePost: externalDeletePost,
  isDeletePostPendingExternal,
}: FacebookCommentsDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [deletePostDialogOpen, setDeletePostDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteType, setDeleteType] = useState<DeleteCommentType>("comment");
  const [selectedCommentId, setSelectedCommentId] = useState<number | null>(null);
  const [replyingToCommentId, setReplyingToCommentId] = useState<number | null>(null);

  // Support both controlled and uncontrolled modes
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;
  const setIsOpen = isControlled ? controlledOnOpenChange || (() => {}) : setInternalOpen;

  const { comments, threadMap, isLoading, isError, loadMore, hasMore } = useComments({
    initialParams: { PostId: postId ?? undefined },
    enabled: isOpen && !!postId,
  });

  const pageInitial = pageName?.charAt(0)?.toUpperCase() || "P";

  const queryClient = useQueryClient();
  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: number) => deleteCommentOnSocial(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments-infinite"] });
      toast.success("Comment deleted successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to delete comment");
    },
  });
  const deleteAiReplyMutation = useMutation({
    mutationFn: (commentId: number) => deleteCommentReplyOnSocial(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments-infinite"] });
      toast.success("Reply deleted successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error) || "Failed to delete reply");
    },
  });
  const deletePostMutation = useDeletePublishedPost();
  const markReviewedMutation = useMutation({
    mutationFn: ({ commentId }: { commentId: number; isReviewed: boolean }) => markAsReviewedCritical(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments-infinite"] });
    },
  });

  // Check if any delete mutation is pending
  const isDeletePostPending = isDeletePostPendingExternal || deletePostMutation.isPending;

  // Check if we have any generator ID for delete functionality
  const canDeletePost = !!(externalDeletePost || generatorIds.customGeneratorPublishSchedulerId);

  const handleDeletePost = () => {
    if (externalDeletePost) {
      externalDeletePost();
      return;
    }

    deletePostMutation.reset();
    const schedulerId = generatorIds.customGeneratorPublishSchedulerId;
    if (schedulerId) {
      deletePostMutation.mutate(schedulerId, {
        onSuccess: () => {
          setDeletePostDialogOpen(false);
          setIsOpen(false);
        },
      });
    }
  };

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

  const handleConfirmDelete = async () => {
    if (!selectedCommentId) return;
    deleteCommentMutation.reset();
    deleteAiReplyMutation.reset();
    try {
      if (deleteType === "comment") {
        await deleteCommentMutation.mutateAsync(selectedCommentId);
      } else {
        await deleteAiReplyMutation.mutateAsync(selectedCommentId);
      }
      setDeleteDialogOpen(false);
      setSelectedCommentId(null);
    } catch {
      // Error displayed inline in DeleteCommentDialog
    }
  };

  const isDeleting = deleteCommentMutation.isPending || deleteAiReplyMutation.isPending;

  const handleMarkReviewed = (commentId: number, isReviewed: boolean) => {
    markReviewedMutation.mutate({ commentId, isReviewed });
  };

  // Helper to check if a comment should show critical styling
  const isUnreviewedCritical = (comment: { isCritical: boolean; isReviewed: boolean }) =>
    comment.isCritical && !comment.isReviewed;

  const formatCommentTime = (timestamp: string | null | undefined): string => {
    // Handle null, undefined, or empty strings
    if (!timestamp || timestamp.trim() === "") {
      return "Unknown time";
    }

    try {
      // Use parseBackendTimestamp for proper UTC handling
      const date = parseBackendTimestamp(timestamp);

      // Check if the parsed date is valid
      if (isNaN(date.getTime())) {
        return "Unknown time";
      }

      return formatDistanceToNow(date, { addSuffix: true });
    } catch {
      return "Unknown time";
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      {children && <SheetTrigger asChild>{children}</SheetTrigger>}
      <SheetContent
        side="right"
        className="w-full max-w-[100vw] sm:max-w-[31.25rem] flex flex-col p-0 gap-0 overflow-hidden bg-neutral-50 dark:bg-neutral-900 [&>button]:hidden"
      >
        <SheetDescription className="sr-only">View Facebook post details and comments</SheetDescription>
        {/* Sticky Header */}
        <SheetHeader className="sticky top-0 z-10 bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 px-4 py-3">
          <div className="flex justify-between items-start p-2">
            <SheetTitle className="flex items-center gap-3">
              <Avatar className="w-10 h-10">
                <AvatarImage src={pageProfilePicUrl} alt={pageName} />
                <AvatarFallback className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
                  {pageInitial}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-neutral-900 dark:text-neutral-100">{pageName}</p>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">{getTimeDisplay}</p>
              </div>
            </SheetTitle>

            <div className="flex items-center gap-2">
              {/* Delete button shown when any generator ID exists */}
              {canDeletePost && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20"
                    disabled={isDeletePostPending}
                    onClick={() => setDeletePostDialogOpen(true)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <AlertDialog
                    open={deletePostDialogOpen}
                    onOpenChange={(open) => {
                      if (!open) deletePostMutation.reset();
                      setDeletePostDialogOpen(open);
                    }}
                  >
                    <AlertDialogContent className="z-[100]">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Published Post</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete this post from Facebook. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      {deletePostMutation.isError && (
                        <Alert
                          variant="destructive"
                          className="rounded-xl max-h-24 overflow-y-auto [overflow-wrap:anywhere]"
                        >
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>{getErrorMessage(deletePostMutation.error)}</AlertDescription>
                        </Alert>
                      )}
                      <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeletePostPending}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={(e) => {
                            e.preventDefault();
                            handleDeletePost();
                          }}
                          disabled={isDeletePostPending}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          {isDeletePostPending ? "Deleting..." : "Delete"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              )}
              <SheetClose asChild>
                <button className="p-2 cursor-pointer rounded-full text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-200 hover:rotate-90">
                  <X className="h-4 w-4" />
                </button>
              </SheetClose>
            </div>
          </div>
        </SheetHeader>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          {/* Post Section */}
          <div className="p-4 border-b border-neutral-200 dark:border-neutral-800">
            <p className="text-sm mb-3 text-neutral-900 dark:text-neutral-100">{getMessage}</p>
            {mediaUrl ? (
              <div className="rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-800 flex justify-center">
                {mediaType === "VIDEO" ? (
                  <video
                    src={mediaUrl}
                    controls
                    playsInline
                    className="show-controls max-w-full max-h-[400px] object-contain"
                  />
                ) : (
                  <Image
                    src={mediaUrl}
                    alt="Post image"
                    width={800}
                    height={400}
                    className="max-w-full max-h-[500px] w-auto h-auto object-contain"
                  />
                )}
              </div>
            ) : null}

            <div className="flex items-center justify-between mt-3 text-xs text-neutral-500 dark:text-neutral-400">
              <span>{comments.length} comments</span>
            </div>
          </div>

          {/* Comments */}
          <div className="p-4 space-y-4">
            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-neutral-500" />
              </div>
            )}

            {isError && (
              <div className="text-center py-8 text-neutral-500 dark:text-neutral-400">
                Failed to load comments. Please try again.
              </div>
            )}

            {!isLoading && !isError && comments.length === 0 && (
              <div className="text-center py-8 text-neutral-500 dark:text-neutral-400">No comments yet.</div>
            )}

            {!isLoading &&
              !isError &&
              comments.map((comment) => (
                <div key={comment.bentoCommentId} className="space-y-3">
                  {/* User Comment */}
                  <div className={`flex gap-3 ${isUnreviewedCritical(comment) ? "relative" : ""}`}>
                    {/* Critical indicator bar */}
                    {isUnreviewedCritical(comment) && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 rounded-full" />
                    )}
                    <Avatar className={`w-8 h-8 ${isUnreviewedCritical(comment) ? "ml-2" : ""}`}>
                      <AvatarFallback
                        className={`w-8 h-8 rounded-full text-xs font-semibold flex items-center justify-center ${
                          isUnreviewedCritical(comment)
                            ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                            : "bg-neutral-300 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300"
                        }`}
                      >
                        {getInitials(comment.commentedByUsername)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div
                        className={`rounded-2xl px-3 py-2 ${
                          isUnreviewedCritical(comment)
                            ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
                            : "bg-neutral-100 dark:bg-neutral-800"
                        }`}
                      >
                        {/* Critical badge */}
                        {isUnreviewedCritical(comment) && (
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-semibold">
                              <AlertTriangle className="h-2.5 w-2.5" />
                              Critical
                            </span>
                          </div>
                        )}
                        <p className="font-semibold text-sm text-neutral-900 dark:text-neutral-100">
                          {comment.commentedByUsername}
                        </p>
                        <p className="text-sm text-neutral-900 dark:text-neutral-100">{comment.commentText}</p>

                        {/* Comment Image */}
                        {comment.commentImageUrl && comment.commentImageUrl.trim() !== "" && (
                          <div className="mt-2 rounded-lg overflow-hidden">
                            <Image
                              src={comment.commentImageUrl}
                              alt="Comment image"
                              width={400}
                              height={300}
                              className="w-full h-auto object-cover max-w-sm cursor-pointer hover:opacity-90 transition-opacity"
                            />
                          </div>
                        )}

                        {/* Comment Video */}
                        {comment.commentVideoUrl && comment.commentVideoUrl.trim() !== "" && (
                          <div className="mt-2 rounded-lg overflow-hidden">
                            <video src={comment.commentVideoUrl} controls className="w-full h-auto max-w-sm rounded-lg">
                              Your browser does not support the video tag.
                            </video>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 ml-3">
                        <span className="text-xs text-neutral-500 dark:text-neutral-400">
                          {formatCommentTime(comment.commentedOnUtc)}
                        </span>
                        {/* Reply button - only show if not already replied */}
                        {!comment.isReplyPublished && (
                          <button
                            onClick={() => setReplyingToCommentId(comment.bentoCommentId)}
                            className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 transition-colors"
                          >
                            Reply
                          </button>
                        )}
                        <div className="flex-1" />
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full">
                              <MoreVertical className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {/* Mark as Reviewed option for critical comments */}
                            {comment.isCritical && !comment.isReviewed && (
                              <DropdownMenuItem
                                className="text-green-600"
                                onClick={() => handleMarkReviewed(comment.bentoCommentId, true)}
                                disabled={markReviewedMutation.isPending}
                              >
                                <CheckCheck className="h-4 w-4 mr-2" />
                                Mark as Reviewed
                              </DropdownMenuItem>
                            )}
                            {/* Unmark as Reviewed option for reviewed critical comments */}
                            {comment.isCritical && comment.isReviewed && (
                              <DropdownMenuItem
                                className="text-amber-600"
                                onClick={() => handleMarkReviewed(comment.bentoCommentId, false)}
                                disabled={markReviewedMutation.isPending}
                              >
                                <AlertTriangle className="h-4 w-4 mr-2" />
                                Mark as Unreviewed
                              </DropdownMenuItem>
                            )}
                            {/* Cancel scheduled AI reply (not yet published) */}
                            {!comment.isReplyPublished && comment.replyScheduledToPublishDateTimeUtc && (
                              <DropdownMenuItem
                                className="text-amber-600"
                                onClick={() => {
                                  setSelectedCommentId(comment.bentoCommentId);
                                  setDeleteType("scheduled-reply");
                                  setDeleteDialogOpen(true);
                                }}
                              >
                                <Clock className="h-4 w-4 mr-2" />
                                Cancel Scheduled Reply
                              </DropdownMenuItem>
                            )}
                            {/* Delete published reply */}
                            {comment.isReplyPublished && (
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => handleDeleteAiReply(comment.bentoCommentId)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete Reply
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() => handleDeleteComment(comment.bentoCommentId)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete Comment
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>

                  {/* Threaded Reply Section */}
                  <div className="ml-11 border-l-2 border-neutral-200 dark:border-neutral-700 pl-3">
                    {/* Child replies from threadMap */}
                    {getChildComments(threadMap, comment.commentId).map((child) => (
                      <div key={child.bentoCommentId} className="flex gap-2 py-2">
                        <Avatar className="w-6 h-6">
                          {/* Page reply avatar */}
                          <AvatarImage src={pageProfilePicUrl} alt={pageName} />
                          <AvatarFallback className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold text-[10px]">
                            {pageInitial}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="bg-neutral-100 dark:bg-neutral-800 rounded-2xl px-3 py-2">
                            <p className="font-semibold text-xs text-neutral-900 dark:text-neutral-100">{pageName}</p>
                            <p className="text-sm text-neutral-900 dark:text-neutral-100">{child.commentText}</p>
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Reply Input - shown when clicking Reply */}
                    {replyingToCommentId === comment.bentoCommentId && (
                      <CommentReplyInput
                        commentId={comment.bentoCommentId}
                        isReplyPublished={comment.isReplyPublished}
                        scheduledPublishTime={comment.replyScheduledToPublishDateTimeUtc}
                        onReplySuccess={() => setReplyingToCommentId(null)}
                      />
                    )}
                  </div>
                </div>
              ))}

            {/* Load More Button */}
            {hasMore && !isLoading && (
              <div className="flex justify-center pt-4">
                <Button variant="outline" onClick={loadMore} className="w-full">
                  Load More Comments
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        <DeleteCommentDialog
          open={deleteDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              deleteCommentMutation.reset();
              deleteAiReplyMutation.reset();
            }
            setDeleteDialogOpen(open);
          }}
          onConfirm={handleConfirmDelete}
          type={deleteType}
          isDeleting={isDeleting}
          errorMessage={getErrorMessage(deleteCommentMutation.error || deleteAiReplyMutation.error)}
        />
      </SheetContent>
    </Sheet>
  );
}
