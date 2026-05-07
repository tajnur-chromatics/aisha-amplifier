"use client";

import { Loader2, Save, Send, Wand2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { UserCommentOnSocialAPI } from "@/features/engagement-center/types/aisha-comment-types";

interface CommentReplySectionProps {
  comment: UserCommentOnSocialAPI;
  replyText: string;
  setReplyText: (text: string) => void;
  isEditing: boolean;
  isGeneratingAI: boolean;
  isUpdating: boolean;
  onSend: () => void;
  onCancel: () => void;
  onAIReply: () => void;
  replyTargetUsername?: string | null;
  onClearTarget?: () => void;
}

export function CommentReplySection({
  comment,
  replyText,
  setReplyText,
  isEditing,
  isGeneratingAI,
  isUpdating,
  onSend,
  onCancel,
  onAIReply,
  replyTargetUsername,
  onClearTarget,
}: CommentReplySectionProps) {
  const replyToLabel = replyTargetUsername
    ? `Replying to @${replyTargetUsername}`
    : isEditing
      ? "Editing reply"
      : `Reply to @${comment.commentedByUsername || comment.commentedByUserId}`;

  return (
    <div className="p-4 border-t border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between gap-2 mb-2 text-xs text-gray-500">
        <span className="truncate flex items-center gap-1">
          {replyToLabel}
          {replyTargetUsername && onClearTarget && (
            <button
              type="button"
              onClick={onClearTarget}
              className="p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer"
              title="Clear reply target"
              data-testid="clear-reply-target"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </span>
        <span className="shrink-0">Reply from {comment.platform || "your account"}</span>
      </div>

      {/* Reply Input */}
      <div className="relative mb-3">
        <Input
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder={isGeneratingAI ? "Generating AI reply..." : "Write your reply..."}
          disabled={isGeneratingAI}
          className="h-12 rounded-lg"
          onKeyDown={(e) => {
            if (
              !e.nativeEvent.isComposing &&
              e.key === "Enter" &&
              !e.shiftKey &&
              !isGeneratingAI &&
              !isUpdating &&
              replyText.trim()
            ) {
              e.preventDefault();
              onSend();
            }
          }}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* AI Reply / Regenerate */}
          {!isEditing && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2 rounded-full"
              onClick={onAIReply}
              disabled={isGeneratingAI || isUpdating}
            >
              {isGeneratingAI ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              AI Reply
            </Button>
          )}

          {/* Cancel */}
          {(replyText || isEditing) && (
            <Button variant="ghost" size="sm" className="gap-2 rounded-full" onClick={onCancel}>
              <X className="h-4 w-4" />
              Cancel
            </Button>
          )}
        </div>

        {/* Send / Save */}
        <Button
          size="sm"
          className="gap-2 rounded-full bg-[#1F263E] hover:bg-[#1F263E]/90 text-white"
          onClick={onSend}
          disabled={!replyText.trim() || isGeneratingAI || isUpdating}
        >
          {isUpdating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isEditing ? (
            <Save className="h-4 w-4" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          {isEditing ? "Save" : "Send"}
        </Button>
      </div>
    </div>
  );
}
