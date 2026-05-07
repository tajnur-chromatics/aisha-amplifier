"use client";

import { Sparkle } from "lucide-react";
import { UserCommentOnSocialAPI } from "@/features/engagement-center/types/aisha-comment-types";
import { AIActionButtons } from "../ai-reply-card/ai-action-buttons";

interface CommentAIInsightTabProps {
  comment: UserCommentOnSocialAPI;
  onUseReply: (text: string) => void;
  onRegenerate: () => void;
  isGenerating: boolean;
  isUpdating: boolean;
}

export function CommentAIInsightTab({
  comment,
  onUseReply,
  onRegenerate,
  isGenerating,
  isUpdating,
}: CommentAIInsightTabProps) {
  return (
    <div className="p-4 space-y-3 bg-primary/5 dark:bg-primary/10 rounded-lg">
      <div className="flex items-center gap-2">
        <div className="bg-primary p-0.5 rounded-full">
          <Sparkle className="h-2 w-2 text-white fill-white" />
        </div>
        <span className="text-sm font-medium text-primary dark:text-gray-300">
          AI Insight
        </span>
      </div>

      <p className="text-sm text-gray-700 dark:text-gray-300">
        {comment.aiInsight || "No AI insight available"}
      </p>

      <div className="p-3 bg-white dark:bg-white/10 rounded-lg space-y-2.5">
        <p className="text-sm text-gray-700 dark:text-gray-300 flex flex-col gap-2">
          <span className="uppercase font-medium text-sm">
            Recommended Response
          </span>
          <span>
            {comment.reply ||
              "We're ready to craft the perfect reply for this comment. Hit the button below to get a smart, on-brand recommendation."}
          </span>
        </p>
        <AIActionButtons
          comment={comment}
          onUseReply={onUseReply}
          onRegenerate={onRegenerate}
          isGenerating={isGenerating}
          isUpdating={isUpdating}
        />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-900 dark:text-slate-100">
          Reasoning
        </p>
        <p className="text-sm text-gray-700 dark:text-gray-300">
          {comment.reasoning || "No reasoning available"}
        </p>
      </div>
    </div>
  );
}
