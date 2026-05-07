"use client";

import { Clock } from "lucide-react";

import { UserCommentOnSocialAPI } from "../../types/aisha-comment-types";
import { formatScheduledDate } from "../../utils/format";
import { getReplyVariant, ReplyCardVariant } from "../../utils/reply-card-utils";
import { AIActionButtons } from "./ai-action-buttons";
import { ReplyStatusHeader } from "./reply-status-header";

interface AIReplyCardProps {
  comment: UserCommentOnSocialAPI;
  onUseReply: (text: string) => void;
  onRegenerate: () => void;
  isGenerating: boolean;
  isUpdating: boolean;
}

// Card wrapper configs - reduces repetition
const CARD_STYLES: Record<ReplyCardVariant, string> = {
  deleted: "rounded-xl bg-red-50 dark:bg-black/5 border border-red-200 dark:border-red-800 p-4",
  published: "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3",
  scheduled: "bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-3",
  pending: "rounded-xl bg-violet-50 border border-violet-200 dark:border-violet-800 dark:bg-black/5 p-4",
  "no-reply": "rounded-xl bg-violet-50 border border-violet-200 dark:border-violet-800 dark:bg-black/5 p-4",
  processing: "rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 p-4",
  escalated: "rounded-xl bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 p-4",
  ignored: "rounded-xl bg-gray-50 dark:bg-gray-800/30 border border-gray-200 dark:border-gray-700 p-4",
  deferred: "rounded-xl bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 p-4",
  failed: "rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 p-4",
};

export function AIReplyCard({ comment, onUseReply, onRegenerate, isGenerating, isUpdating }: AIReplyCardProps) {
  const variant = getReplyVariant(comment);
  const hasReply = !!comment.reply;
  const showActions = variant === "pending" || variant === "no-reply";

  return (
    <div className={CARD_STYLES[variant]}>
      <ReplyStatusHeader variant={variant} />

      {variant === "ignored" && comment.aiInsight && (
        <p className="text-sm text-gray-600 dark:text-gray-400">{comment.aiInsight}</p>
      )}

      {hasReply && <p className="text-sm text-gray-700 dark:text-gray-300">{comment.reply}</p>}

      {variant === "scheduled" && comment.replyScheduledToPublishDateTimeUtc && (
        <div className="flex items-center gap-1 text-xs text-purple-600 dark:text-purple-400 mt-2">
          <Clock className="h-3 w-3" />
          <span>Scheduled: {formatScheduledDate(comment.replyScheduledToPublishDateTimeUtc)}</span>
        </div>
      )}

      {showActions && (
        <AIActionButtons
          comment={comment}
          onUseReply={onUseReply}
          onRegenerate={onRegenerate}
          isGenerating={isGenerating}
          isUpdating={isUpdating}
        />
      )}
    </div>
  );
}
