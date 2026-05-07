"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { AlertTriangle, CheckCheck, Clock, Heart, Loader2, MoreVertical, Trash2, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import InstagramLogo from "@/assets/logos/instagram";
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
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CommentReplyInput } from "@/features/ai-generated-posts/components/comment-reply-input";
import { DeleteCommentDialog, DeleteCommentType } from "@/features/ai-generated-posts/components/delete-comment-dialog";
import { useDeletePublishedPost } from "@/features/aisha-scheduler/hooks";
import { useComments } from "@/features/engagement-center/hooks/use-comments";
import { markAsReviewedCritical } from "@/features/engagement-center/services/aisha-comment.service";
import { getChildComments } from "@/features/engagement-center/utils/thread-utils";
import InstagramVideoEmbed from "@/features/social-studio/facebook-instagram/components/posts/instagram-video-embed";
import type { GeneratorIds } from "@/features/user-comments/types";
import { deleteCommentOnSocial, deleteCommentReplyOnSocial } from "@/services/social-content-deletion.service";
import { parseBackendTimestamp } from "@/utils/date";
import { getErrorMessage } from "@/utils/error";

interface InstagramPostDialogProps {
  children?: React.ReactNode;
  renderCaption: React.ReactNode;
  getTimeDisplay: string | null;
  displayUsername: string | undefined;
  userInitial: string | undefined;
  profilePicUrl?: string;
  mediaUrl: string;
  mediaType?: string;
  permalink?: string;
  caption?: string | null;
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
  /** Optional controlled open state */
  open?: boolean;
  /** Optional callback when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Optional override for post deletion (e.g. calendar uses a different endpoint) */
  onDeletePost?: () => void;
  /** Whether the external delete is pending */
  isDeletePostPendingExternal?: boolean;
  /** Post ID for fetching comments via AishaComment API */
  postId?: string | null;
}

export default function InstagramPostDialog({
  children,
  renderCaption,
  getTimeDisplay,
  displayUsername,
  userInitial,
  profilePicUrl,
  mediaUrl,
  mediaType,
  permalink,
  caption,
  generatorIds,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  onDeletePost: externalDeletePost,
  isDeletePostPendingExternal,
  postId,
}: InstagramPostDialogProps) {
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

  const isDeletingComment = deleteCommentMutation.isPending || deleteAiReplyMutation.isPending;

  const handleMarkReviewed = (commentId: number, isReviewed: boolean) => {
    markReviewedMutation.mutate({ commentId, isReviewed });
  };

  // Helper to check if a comment should show critical styling
  const isUnreviewedCritical = (comment: { isCritical: boolean; isReviewed: boolean }) =>
    comment.isCritical && !comment.isReviewed;

  const [imageError, setImageError] = useState(false);

  const formatCommentTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

      if (diffInHours < 24) {
        return `${Math.floor(diffInHours)}h`;
      } else if (diffInHours < 168) {
        return `${Math.floor(diffInHours / 24)}d`;
      } else {
        return `${Math.floor(diffInHours / 168)}w`;
      }
    } catch {
      return "Unknown";
    }
  };

  const formatScheduledTime = (timestamp: string | null | undefined): string => {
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

  // Handle potentially undefined values by providing fallback defaults
  const getInitials = (name: string | undefined) => {
    if (!name) return "?";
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
        className="w-full max-w-[100vw] sm:max-w-[31.25rem] p-0 gap-0 overflow-hidden bg-white dark:bg-neutral-900 [&>button]:hidden"
      >
        <SheetTitle className="sr-only">Instagram post dialog</SheetTitle>
        <SheetDescription className="sr-only">View Instagram post details and comments</SheetDescription>

        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8">
              <AvatarImage src={profilePicUrl} alt={displayUsername} />
              <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-sm font-semibold">
                {userInitial || "?"}
              </AvatarFallback>
            </Avatar>
            <span className="font-semibold text-sm text-neutral-900 dark:text-neutral-100">
              {displayUsername || "Unknown User"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {/* Delete button shown when any generator ID exists */}
            {canDeletePost && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20"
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
                        This will permanently delete this post from Instagram. This action cannot be undone.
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
              <button className="p-2 rounded-full text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-200 hover:rotate-90">
                <X className="h-4 w-4" />
              </button>
            </SheetClose>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto">
          {/* Media Section */}
          <div className="bg-black flex items-center justify-center max-h-[350px] overflow-hidden">
            {mediaType === "VIDEO" ? (
              <InstagramVideoEmbed permalink={permalink} mediaUrl={mediaUrl} className="aspect-square max-h-[350px]" />
            ) : !imageError ? (
              <Image
                src={mediaUrl}
                alt={caption || "Instagram post"}
                width={500}
                height={350}
                className="max-w-full max-h-[350px] w-auto h-auto object-contain"
                unoptimized
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full aspect-square max-h-[350px] flex flex-col items-center justify-center p-8 bg-gray-100 dark:bg-gray-900">
                <div className="w-20 h-20 mb-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <InstagramLogo className="w-12 h-12 text-white" />
                </div>

                <p className="text-sm text-muted-foreground text-center">Image unavailable</p>

                <p className="text-xs text-muted-foreground text-center mt-1">
                  <a
                    href={permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    View on Instagram
                  </a>
                </p>
              </div>
            )}
          </div>

          {/* Caption and Comments Section */}
          <div className="p-4 space-y-4">
            {/* Caption */}
            {renderCaption && (
              <div className="flex gap-3">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={profilePicUrl} alt={displayUsername} />
                  <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-sm font-semibold">
                    {userInitial || "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm text-neutral-900 dark:text-neutral-100">
                    <span className="font-semibold mr-2">{displayUsername || "Unknown User"}</span>
                    {renderCaption}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    {formatScheduledTime(getTimeDisplay)}
                  </p>
                </div>
              </div>
            )}

            {/* Comments */}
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
              <div className="text-center py-8 text-neutral-500 dark:text-neutral-400 text-sm">No comments yet.</div>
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
                        className={`text-sm font-semibold ${
                          isUnreviewedCritical(comment)
                            ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                            : "bg-neutral-300 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300"
                        }`}
                      >
                        {getInitials(comment.commentedByUsername)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      {/* Critical badge */}
                      {isUnreviewedCritical(comment) && (
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-semibold">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            Critical
                          </span>
                        </div>
                      )}
                      <p
                        className={`text-sm ${
                          isUnreviewedCritical(comment)
                            ? "text-red-900 dark:text-red-100"
                            : "text-neutral-900 dark:text-neutral-100"
                        }`}
                      >
                        <span className="font-semibold mr-2">{comment.commentedByUsername}</span>
                        {comment.commentText}
                      </p>

                      {/* Comment Image */}
                      {comment.commentImageUrl && comment.commentImageUrl.trim() !== "" && (
                        <div className="mt-2 rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-700">
                          <Image
                            src={comment.commentImageUrl}
                            alt="Comment image"
                            width={300}
                            height={200}
                            className="w-full h-auto object-cover max-w-xs cursor-pointer hover:opacity-90 transition-opacity"
                          />
                        </div>
                      )}

                      {/* Comment Video */}
                      {comment.commentVideoUrl && comment.commentVideoUrl.trim() !== "" && (
                        <div className="mt-2 rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-700">
                          <video src={comment.commentVideoUrl} controls className="w-full h-auto max-w-xs rounded-lg">
                            Your browser does not support the video tag.
                          </video>
                        </div>
                      )}

                      <div className="flex items-center gap-3 mt-1">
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
                    <button className="p-1">
                      <Heart className="w-4 h-4 text-neutral-400" />
                    </button>
                  </div>

                  {/* Threaded Reply Section */}
                  <div className="ml-11 border-l-2 border-neutral-200 dark:border-neutral-700 pl-3">
                    {/* Child replies from threadMap */}
                    {getChildComments(threadMap, comment.commentId).map((child) => (
                      <div key={child.bentoCommentId} className="flex gap-2 py-2">
                        <Avatar className="w-6 h-6">
                          {/* Page reply avatar */}
                          <AvatarImage src={profilePicUrl} alt={displayUsername} />
                          <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-[10px] font-semibold">
                            {userInitial || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="text-sm text-neutral-900 dark:text-neutral-100">
                            <span className="font-semibold mr-2">{displayUsername || "Unknown User"}</span>
                            {child.commentText}
                          </p>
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
                <Button variant="outline" onClick={loadMore} size="sm" className="w-full">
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
          isDeleting={isDeletingComment}
          errorMessage={getErrorMessage(deleteCommentMutation.error || deleteAiReplyMutation.error)}
        />
      </SheetContent>
    </Sheet>
  );
}
