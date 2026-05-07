"use client";

import { ThumbsUp, MessageCircle, Share2 } from "lucide-react";
import { InteractionButton } from "./interaction-button";

interface FacebookInteractionsProps {
  onCommentClick?: () => void;
  disableAll?: boolean;
  commentCount?: number;
  criticalCommentCount?: number;
}

export function FacebookInteractions({
  onCommentClick,
  disableAll = false,
  commentCount = 0,
  criticalCommentCount = 0,
}: FacebookInteractionsProps) {
  const commentLabel =
    commentCount > 0 ? `Comment (${commentCount})` : "Comment";

  return (
    <div className="flex items-center justify-between gap-3">
      <InteractionButton
        icon={ThumbsUp}
        label="Like"
        disabled={disableAll || true}
      />
      <InteractionButton
        icon={MessageCircle}
        label={
          <span className="flex items-center gap-1">
            {commentLabel}
            {criticalCommentCount > 0 && (
              <span className="px-1.5 py-0.5 text-xs bg-red-500 text-white rounded-full">
                {criticalCommentCount}
              </span>
            )}
          </span>
        }
        disabled={disableAll || !onCommentClick}
        onClick={onCommentClick}
        className={
          criticalCommentCount > 0
            ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50"
            : undefined
        }
      />
      <InteractionButton
        icon={Share2}
        label="Share"
        disabled={disableAll || true}
      />
    </div>
  );
}
