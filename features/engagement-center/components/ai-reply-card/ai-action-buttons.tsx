"use client";

import { Loader2, RefreshCw, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";

import { UserCommentOnSocialAPI } from "../../types/aisha-comment-types";
import { getReplyVariant } from "../../utils/reply-card-utils";

interface AIActionButtonsProps {
  comment: UserCommentOnSocialAPI;
  onUseReply: (text: string) => void;
  onRegenerate: () => void;
  isGenerating: boolean;
  isUpdating: boolean;
}

export function AIActionButtons({
  comment,
  onUseReply,
  onRegenerate,
  isGenerating,
  isUpdating,
}: AIActionButtonsProps) {
  const variant = getReplyVariant(comment);
  const hasReply = !!comment.reply;

  return (
    <div className="flex items-end justify-end mt-4">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          className="gap-2 rounded-full h-9"
          onClick={onRegenerate}
          disabled={isGenerating || isUpdating}
        >
          {isGenerating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : hasReply ? (
            <RefreshCw className="h-4 w-4" />
          ) : (
            <Wand2 className="h-4 w-4" />
          )}
          {hasReply ? "Re-think" : "Generate Reply With AI"}
        </Button>
        {variant === "pending" && (
          <Button onClick={() => onUseReply(comment.reply || "")}>
            Use This
          </Button>
        )}
      </div>
    </div>
  );
}
