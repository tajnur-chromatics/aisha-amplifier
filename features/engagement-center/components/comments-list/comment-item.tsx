"use client";

import { MessageSquareText, MessagesSquare } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { UserCommentOnSocialAPI } from "@/features/engagement-center/types/aisha-comment-types";
import { formatRelativeTime, getCommentDisplayName, getUserInitials } from "@/features/engagement-center/utils/format";
import { getPlatformLogo } from "@/features/engagement-center/utils/platform-utils";
import { cn } from "@/lib/utils";
import { ReplyStatusBadge } from "../reply-status-badge";
import { SentimentBadge } from "../sentiment-badge";

interface CommentItemProps {
  comment: UserCommentOnSocialAPI;
  replyCount: number;
  isSelected: boolean;
  isActive: boolean;
  onClick: (id: number) => void;
  onSelectChange: (id: number, checked: boolean) => void;
}

export function CommentItem({ comment, replyCount, isSelected, isActive, onClick, onSelectChange }: CommentItemProps) {
  const PlatformLogo = getPlatformLogo(comment.platform);
  const displayName = getCommentDisplayName(comment.commentedByUsername, comment.platform);

  return (
    <div
      onClick={() => onClick(comment.bentoCommentId)}
      className={cn(
        "p-4 border-b border-gray-200 dark:border-muted cursor-pointer transition-colors hover:bg-primary/5 space-y-3",
        isActive && "bg-primary/5",
      )}
    >
      <div className="space-y-2.5">
        {/* Header Row */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2.5 items-center">
            <Checkbox
              checked={isSelected}
              onCheckedChange={(checked) => onSelectChange(comment.bentoCommentId, checked === true)}
              onClick={(e) => e.stopPropagation()}
              className="z-10"
            />
            <div className="flex items-center gap-2">
              <div className="relative">
                <Avatar className="h-9 w-9 md:h-10 md:w-10 shrink-0">
                  <AvatarFallback className="bg-linear-to-br from-purple-500 to-pink-500 text-white text-sm">
                    {getUserInitials(displayName)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-0.5 right-0.5 flex items-center justify-center w-4 h-4 text-xs font-semibold bg-white dark:bg-gray-800 border rounded-full shadow-md">
                  <PlatformLogo className="w-3 h-3" />
                </div>
              </div>

              {/* User Info */}
              <div>
                <div className="flex items-center gap-1">
                  <p className="text-sm truncate font-medium">{displayName}</p>
                  <MessageSquareText className="text-primary dark:text-blue-400 w-4 h-4" />
                </div>
                <p className="text-muted-foreground text-xs mt-1">
                  {comment.platform} • {formatRelativeTime(comment.commentedOnUtc)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Comment Text */}
        <div className="text-sm text-gray-800 dark:text-gray-300 line-clamp-2">{comment.commentText}</div>
      </div>

      {/* Tags Row */}
      <div className="flex flex-wrap gap-1.5 mt-1">
        <SentimentBadge sentiment={comment.sentiment} size="sm" />
        <ReplyStatusBadge status={comment.replyStatus} replyAuthorType={comment.replyAuthorType} size="sm" />
        {comment.isCritical && (
          <span className="px-2 py-0.5 text-xs bg-[#FE9A000D] text-[#FE9A00] border border-[#FE9A00] rounded-full">
            Need approvals
          </span>
        )}
        {replyCount > 0 && (
          <span className="px-2 py-0.5 text-xs text-muted-foreground bg-gray-100 dark:bg-white/10 rounded-full inline-flex items-center gap-1">
            <MessagesSquare className="h-3 w-3" />
            {replyCount} {replyCount === 1 ? "reply" : "replies"}
          </span>
        )}
      </div>
    </div>
  );
}
