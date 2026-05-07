"use client";

import { Bot, Trash2, User } from "lucide-react";
import Image from "next/image";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  ReplyAuthorType,
  ReplyStatus,
  UserCommentOnSocialAPI,
} from "@/features/engagement-center/types/aisha-comment-types";
import { formatRelativeTime, getCommentDisplayName, getUserInitials } from "@/features/engagement-center/utils/format";
import { cn } from "@/lib/utils";
import { AIReplyCard } from "../ai-reply-card";

interface CommentThreadItemProps {
  comment: UserCommentOnSocialAPI;
  isChild?: boolean;
  isReplyTarget?: boolean;
  isDeleting: boolean;
  onEditReply: (comment: UserCommentOnSocialAPI) => void;
  onDeleteReply: (comment: UserCommentOnSocialAPI) => void;
  onUseReply: (text: string) => void;
  onRegenerate: (comment: UserCommentOnSocialAPI) => void;
  isGeneratingAI: boolean;
  isUpdating: boolean;
  onResolveCritical: (comment: UserCommentOnSocialAPI) => void;
}

const PUBLISHED_OR_SCHEDULED = new Set<ReplyStatus>([ReplyStatus.ReplyPublished, ReplyStatus.Scheduled]);

// Check if a timestamp is the default/epoch value from the backend
function isEpochTimestamp(timestamp: string): boolean {
  return !timestamp || timestamp.startsWith("0001-01-01");
}

export function CommentThreadItem({
  comment,
  isChild = false,
  isReplyTarget = false,
  isDeleting,
  onDeleteReply,
  onUseReply,
  onRegenerate,
  isGeneratingAI,
  isUpdating,
  onResolveCritical,
}: CommentThreadItemProps) {
  const hasPublishedReply = PUBLISHED_OR_SCHEDULED.has(comment.replyStatus);
  const isOwnReply = isChild && comment.isOwnAccountReply;
  const displayName = getCommentDisplayName(comment.commentedByUsername, comment.platform);

  const handleCritical = () => {
    onResolveCritical(comment);
  };

  // Own-account replies: right-aligned, different style
  if (isOwnReply) {
    return (
      <div className="ml-8" data-testid="comment-thread-item">
        <div className="bg-primary/10 rounded-lg rounded-br-none p-3 w-4/5 ml-auto border border-primary/20 space-y-1.5">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-primary">Your Reply</span>
            <span
              className={cn(
                "inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded",
                comment.replyAuthorType === ReplyAuthorType.AI
                  ? "text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30"
                  : "text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30",
              )}
            >
              {comment.replyAuthorType === ReplyAuthorType.AI ? (
                <Bot className="h-2.5 w-2.5" />
              ) : (
                <User className="h-2.5 w-2.5" />
              )}
              {comment.replyAuthorType === ReplyAuthorType.AI ? "AI" : "User"}
            </span>
            <button
              type="button"
              onClick={() => onDeleteReply(comment)}
              disabled={isDeleting}
              className="ml-auto text-muted-foreground hover:text-destructive transition-colors cursor-pointer disabled:opacity-50"
              title="Delete reply"
              data-testid="thread-delete-reply-button"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300">{comment.commentText}</p>
          {!isEpochTimestamp(comment.commentedOnUtc) && (
            <p className="text-xs text-gray-400 text-right">{formatRelativeTime(comment.commentedOnUtc)}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-2", isChild && "ml-8")} data-testid="comment-thread-item">
      {/* Comment bubble */}
      <div
        className={cn(
          "rounded-lg p-3 w-4/5",
          comment.isCritical && !comment.isReviewed ? "border-2 border-red-400 dark:border-red-800" : "",
          isReplyTarget ? "bg-primary/10 dark:bg-primary/5 ring-1 ring-primary/30" : "bg-[#B1BFDA33] dark:bg-white/5",
        )}
      >
        {/* Header: avatar + username + timestamp */}
        <div className="flex items-center gap-2 mb-1.5">
          <Avatar className="h-6 w-6 shrink-0">
            <AvatarFallback className="bg-linear-to-br from-purple-500 to-pink-500 text-white text-[10px]">
              {getUserInitials(displayName)}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium truncate">{displayName}</span>
          <span className="text-xs text-muted-foreground shrink-0">{formatRelativeTime(comment.commentedOnUtc)}</span>
        </div>

        {/* Comment text */}
        <p className="text-sm text-gray-700 dark:text-gray-300">{comment.commentText}</p>

        {/* Comment media */}
        {comment.commentImageUrl && (
          <div className="mt-2 relative h-32 w-32 rounded-lg overflow-hidden">
            <Image src={comment.commentImageUrl} alt="Comment attachment" fill className="object-cover" />
          </div>
        )}
        {comment.commentVideoUrl && (
          <div className="mt-2 relative h-32 w-48 rounded-lg overflow-hidden">
            <video src={comment.commentVideoUrl} controls className="w-full h-full object-cover rounded-lg">
              Your browser does not support the video tag.
            </video>
          </div>
        )}

        {/* Actions row: Reply button + status badge */}
        <div className="flex items-center mt-2">
          <div className="mt-2 flex gap-2">
            {comment.isCritical && !comment.isReviewed ? (
              <button
                type="button"
                onClick={handleCritical}
                className="text-xs font-medium text-primary dark:hover:text-white hover:text-black transition-colors cursor-pointer"
                data-testid="thread-resolve-critical-button"
              >
                Resolve Critical
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* AI reply card (for unpublished suggestions) - only on root comments */}
      {!isChild && !hasPublishedReply && (
        <AIReplyCard
          comment={comment}
          onUseReply={onUseReply}
          onRegenerate={() => onRegenerate(comment)}
          isGenerating={isGeneratingAI}
          isUpdating={isUpdating}
        />
      )}

      {/* Show published reply inline when there are no child comments carrying the reply text */}
      {!isChild && hasPublishedReply && comment.reply && !comment.children?.length && (
        <div className="ml-8">
          <div className="bg-primary/10 rounded-lg rounded-br-none p-3 w-4/5 ml-auto border border-primary/20 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-primary">Your Reply</span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded",
                  comment.replyAuthorType === ReplyAuthorType.AI
                    ? "text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30"
                    : "text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30",
                )}
              >
                {comment.replyAuthorType === ReplyAuthorType.AI ? (
                  <Bot className="h-2.5 w-2.5" />
                ) : (
                  <User className="h-2.5 w-2.5" />
                )}
                {comment.replyAuthorType === ReplyAuthorType.AI ? "AI" : "User"}
              </span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300">{comment.reply}</p>
          </div>
        </div>
      )}
    </div>
  );
}
