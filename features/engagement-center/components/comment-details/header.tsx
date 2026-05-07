"use client";

import { MessageSquareText, SquareArrowOutUpRight, X } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UserCommentOnSocialAPI } from "@/features/engagement-center/types/aisha-comment-types";
import { getCommentDisplayName, getUserInitials } from "@/features/engagement-center/utils/format";
import { getPlatformLogo } from "@/features/engagement-center/utils/platform-utils";

interface CommentDetailsHeaderProps {
  comment: UserCommentOnSocialAPI;
  onClose?: () => void;
}

export function CommentDetailsHeader({ comment, onClose }: CommentDetailsHeaderProps) {
  const PlatformLogo = getPlatformLogo(comment.platform);
  const displayName = getCommentDisplayName(comment.commentedByUsername, comment.platform);

  return (
    <div className="flex items-center gap-3 p-4 border-b border-gray-200 dark:border-muted h-[73px]">
      {/* Avatar */}
      <Avatar className="h-9 w-9 md:h-10 md:w-10 shrink-0">
        <AvatarFallback className="bg-linear-to-br from-purple-500 to-pink-500 text-white text-sm">
          {getUserInitials(displayName)}
        </AvatarFallback>
      </Avatar>

      {/* User Info */}
      <div className="flex-1 min-w-0">
        <h3 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-100 truncate">
          <span className="truncate">{displayName}</span>
          <MessageSquareText className="text-primary dark:text-blue-400 w-4 h-4 shrink-0" />
        </h3>
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <PlatformLogo className="w-3 h-3" />
          <span>{comment.platform}</span>
        </div>
      </div>

      {/* Visit Button - links to the post on the platform */}
      {comment.postPlatformLink && (
        <div className="shrink-0">
          <a
            href={comment.postPlatformLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm font-medium text-primary dark:text-blue-400 py-2 px-3 border border-primary/20 dark:border-blue-400/20 rounded-lg"
          >
            <SquareArrowOutUpRight className="w-4 h-4" />
            Visit
          </a>
        </div>
      )}

      {/* Close Button */}
      {onClose && (
        <button
          onClick={onClose}
          className="shrink-0 h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      )}
    </div>
  );
}
