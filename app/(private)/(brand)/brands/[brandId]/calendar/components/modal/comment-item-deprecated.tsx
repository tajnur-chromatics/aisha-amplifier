// Reason for Deprecation 
// this modal has been using in unified-post-modal.tsx
// Check that for deprecation reason

"use client";

import Image from "next/image";
import {
  AlertTriangle,
  CheckCheck,
  Clock,
  MoreVertical,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CommentReplyInput } from "@/features/ai-generated-posts/components/comment-reply-input";
import { cn } from "@/lib/utils";
import {
  COMMENTER_AVATAR_STYLES,
  formatCommentTime,
  formatShortTime,
  getInitials,
  isUnreviewedCritical,
} from "../../utils/comment-utils";

// ─── Types ─────────────────────────────────────────────────────────────────────

interface CommentItemProps {
  comment: {
    bentoCommentId: number;
    commentedByUsername: string;
    commentText: string;
    commentedOnUtc: string;
    commentImageUrl?: string | null;
    commentVideoUrl?: string | null;
    isCritical: boolean;
    isReviewed: boolean;
    isReplyPublished: boolean;
    reply?: string | null;
    replyScheduledToPublishDateTimeUtc?: string | null;
  };
  ownerAvatarClass: string;
  displayUsername: string;
  userInitial: string;
  supportsCriticalReview: boolean;
  useBubbleStyle: boolean;
  isReplyingTo: boolean;
  isMarkReviewedPending: boolean;
  onReplyClick: (commentId: number) => void;
  onReplySuccess: () => void;
  onDeleteComment: (commentId: number) => void;
  onDeleteAiReply: (commentId: number) => void;
  onCancelScheduledReply: (commentId: number) => void;
  onMarkReviewed: (commentId: number, isReviewed: boolean) => void;
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function CommentItem({
  comment,
  ownerAvatarClass,
  displayUsername,
  userInitial,
  supportsCriticalReview,
  useBubbleStyle,
  isReplyingTo,
  isMarkReviewedPending,
  onReplyClick,
  onReplySuccess,
  onDeleteComment,
  onDeleteAiReply,
  onCancelScheduledReply,
  onMarkReviewed,
}: CommentItemProps) {
  const isCritical = supportsCriticalReview && isUnreviewedCritical(comment);

  return (
    <div className="space-y-3">
      {/* ─── User Comment ─── */}
      <div className={cn("flex gap-3", isCritical && "relative")}>
        {/* Critical indicator bar */}
        {isCritical && (
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 rounded-full" />
        )}

        <Avatar className={cn("w-8 h-8", isCritical && "ml-2")}>
          <AvatarFallback
            className={cn(
              "text-sm font-semibold",
              isCritical
                ? COMMENTER_AVATAR_STYLES.critical
                : COMMENTER_AVATAR_STYLES.default,
            )}
          >
            {getInitials(comment.commentedByUsername)}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1">
          {/* Bubble wrapper for Facebook style */}
          <div
            className={cn(
              useBubbleStyle &&
                !isCritical &&
                "bg-neutral-100 dark:bg-neutral-800 rounded-2xl px-3 py-2",
              useBubbleStyle &&
                isCritical &&
                "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl px-3 py-2",
            )}
          >
            {/* Critical badge */}
            {isCritical && (
              <div className="flex items-center gap-1.5 mb-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-semibold">
                  <AlertTriangle className="h-2.5 w-2.5" />
                  Critical
                </span>
              </div>
            )}

            <p
              className={cn(
                "text-sm",
                isCritical
                  ? "text-red-900 dark:text-red-100"
                  : "text-neutral-900 dark:text-neutral-100",
              )}
            >
              <span className="font-semibold mr-2">
                {comment.commentedByUsername}
              </span>
              {comment.commentText}
            </p>

            {/* Comment Image */}
            {comment.commentImageUrl &&
              comment.commentImageUrl.trim() !== "" && (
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
            {comment.commentVideoUrl &&
              comment.commentVideoUrl.trim() !== "" && (
                <div className="mt-2 rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-700">
                  <video
                    src={comment.commentVideoUrl}
                    controls
                    className="w-full h-auto max-w-xs rounded-lg"
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
              )}
          </div>

          {/* Comment actions row */}
          <div
            className={cn(
              "flex items-center gap-3 mt-1",
              useBubbleStyle && "ml-3",
            )}
          >
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              {useBubbleStyle
                ? formatCommentTime(comment.commentedOnUtc)
                : formatShortTime(comment.commentedOnUtc)}
            </span>

            {/* Reply button - only show if not already replied */}
            {!comment.isReplyPublished && (
              <button
                onClick={() => onReplyClick(comment.bentoCommentId)}
                className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 transition-colors"
              >
                Reply
              </button>
            )}

            <div className="flex-1" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 rounded-full"
                >
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {/* Mark as Reviewed option for critical comments */}
                {supportsCriticalReview &&
                  comment.isCritical &&
                  !comment.isReviewed && (
                    <DropdownMenuItem
                      className="text-green-600"
                      onClick={() =>
                        onMarkReviewed(comment.bentoCommentId, true)
                      }
                      disabled={isMarkReviewedPending}
                    >
                      <CheckCheck className="h-4 w-4 mr-2" />
                      Mark as Reviewed
                    </DropdownMenuItem>
                  )}
                {/* Unmark as Reviewed option */}
                {supportsCriticalReview &&
                  comment.isCritical &&
                  comment.isReviewed && (
                    <DropdownMenuItem
                      className="text-amber-600"
                      onClick={() =>
                        onMarkReviewed(comment.bentoCommentId, false)
                      }
                      disabled={isMarkReviewedPending}
                    >
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      Mark as Unreviewed
                    </DropdownMenuItem>
                  )}
                {/* Cancel scheduled AI reply (not yet published) */}
                {!comment.isReplyPublished &&
                  comment.replyScheduledToPublishDateTimeUtc && (
                    <DropdownMenuItem
                      className="text-amber-600"
                      onClick={() =>
                        onCancelScheduledReply(comment.bentoCommentId)
                      }
                    >
                      <Clock className="h-4 w-4 mr-2" />
                      Cancel Scheduled Reply
                    </DropdownMenuItem>
                  )}
                {/* Delete published reply */}
                {comment.isReplyPublished && (
                  <DropdownMenuItem
                    className="text-red-600"
                    onClick={() => onDeleteAiReply(comment.bentoCommentId)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Reply
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  className="text-red-600"
                  onClick={() => onDeleteComment(comment.bentoCommentId)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Comment
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Heart icon (non-bubble style only, e.g. Instagram/TikTok) */}
        {/* {!useBubbleStyle && (
          <button className="p-1">
            <Heart className="w-4 h-4 text-neutral-400" />
          </button>
        )} */}
      </div>

      {/* ─── Threaded Reply Section ─── */}
      <div className="ml-11 border-l-2 border-neutral-200 dark:border-neutral-700 pl-3">
        {/* Scheduled Reply (not yet published) */}
        {comment.reply &&
          !comment.isReplyPublished &&
          comment.replyScheduledToPublishDateTimeUtc && (
            <div className="flex gap-2 py-2">
              <Avatar className="w-6 h-6">
                <AvatarFallback
                  className={cn("text-[10px] font-semibold", ownerAvatarClass)}
                >
                  {userInitial}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl px-3 py-2">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-semibold">
                      <Clock className="h-2.5 w-2.5" />
                      Scheduled
                    </span>
                    <span className="text-[10px] text-amber-600 dark:text-amber-400">
                      {formatShortTime(
                        comment.replyScheduledToPublishDateTimeUtc,
                      )}
                    </span>
                  </div>
                  {useBubbleStyle && (
                    <p className="font-semibold text-xs text-neutral-900 dark:text-neutral-100">
                      {displayUsername}
                    </p>
                  )}
                  <p className="text-sm text-neutral-900 dark:text-neutral-100">
                    {!useBubbleStyle && (
                      <span className="font-semibold mr-2">
                        {displayUsername}
                      </span>
                    )}
                    {comment.reply}
                  </p>
                </div>
              </div>
            </div>
          )}

        {/* Published Reply */}
        {comment.reply && comment.isReplyPublished && (
          <div className="flex gap-2 py-2">
            <Avatar className="w-6 h-6">
              <AvatarFallback
                className={cn("text-[10px] font-semibold", ownerAvatarClass)}
              >
                {userInitial}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              {useBubbleStyle ? (
                <div className="bg-neutral-100 dark:bg-neutral-800 rounded-2xl px-3 py-2">
                  <p className="font-semibold text-xs text-neutral-900 dark:text-neutral-100">
                    {displayUsername}
                  </p>
                  <p className="text-sm text-neutral-900 dark:text-neutral-100">
                    {comment.reply}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-neutral-900 dark:text-neutral-100">
                  <span className="font-semibold mr-2">{displayUsername}</span>
                  {comment.reply}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Reply Input */}
        {isReplyingTo && (
          <CommentReplyInput
            commentId={comment.bentoCommentId}
            existingAiReply={comment.reply}
            isReplyPublished={comment.isReplyPublished}
            publishedReply={comment.reply}
            scheduledPublishTime={comment.replyScheduledToPublishDateTimeUtc}
            onReplySuccess={onReplySuccess}
          />
        )}
      </div>
    </div>
  );
}
