"use client";

import { useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  RefreshCw,
  Reply,
  Send,
  Wand2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { useOffline } from "@/components/providers/offline-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateUserComment } from "@/features/engagement-center/hooks";
import {
  APISentimentResponse,
  ReplyAuthorType,
  UserCommentOnSocialAPI,
} from "@/features/engagement-center/types/aisha-comment-types";
import { ensureUtcTimestamp } from "@/utils/date";

interface CommentCardProps {
  comment: UserCommentOnSocialAPI;
  childReplies?: UserCommentOnSocialAPI[];
}

const SENTIMENT_EMOJI: Record<string, string> = {
  "strongly positive": "😍",
  positive: "😊",
  neutral: "😐",
  mixed: "😐",
  negative: "😞",
  "strongly negative": "😡",
  Praise: "👏",
  Unknown: "❓",
};

const SENTIMENT_CLASS: Record<string, string> = {
  "strongly positive": "bg-success/5 dark:bg-success/10 border-success/50 dark:border-success/20",
  positive: "bg-success/5 dark:bg-success/10 border-success/50 dark:border-success/20",
  negative: "bg-destructive/5 dark:bg-destructive/10 border-destructive/50 dark:border-destructive/20",
  "strongly negative": "bg-destructive/5 dark:bg-destructive/10 border-destructive/50 dark:border-destructive/20",
  mixed: "bg-warning/5 dark:bg-warning/10 border-warning/50 dark:border-warning/20",
};

const DEFAULT_CLASS = "bg-muted/5 dark:bg-muted/10 border-muted/50 dark:border-muted/20";

const getSentimentConfig = (sentiment: APISentimentResponse) => {
  const label = sentiment ?? "Unknown";
  return {
    emoji: SENTIMENT_EMOJI[label] ?? "😐",
    label,
    className: SENTIMENT_CLASS[label] ?? DEFAULT_CLASS,
  };
};

const formatCommentTime = (dateString: string) => {
  try {
    return formatDistanceToNow(ensureUtcTimestamp(dateString), {
      addSuffix: true,
    });
  } catch {
    return dateString;
  }
};

const getInitials = (username: string) => {
  if (!username) return "?";
  const parts = username.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return username.slice(0, 2).toUpperCase();
};

type ReplyMode = "none" | "reply";

function isEpochTimestamp(timestamp: string): boolean {
  return !timestamp || timestamp.startsWith("0001-01-01");
}

export function CommentCard({ comment, childReplies = [] }: CommentCardProps) {
  const sentimentConfig = getSentimentConfig(comment.sentiment);
  const queryClient = useQueryClient();
  const { isOffline } = useOffline();

  // UI State
  const [isPending, setIsPending] = useState(false);
  const [replyMode, setReplyMode] = useState<ReplyMode>("none");
  const [replyText, setReplyText] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [hasUsedAiReply, setHasUsedAiReply] = useState(false);
  const [aiGeneratedText, setAiGeneratedText] = useState("");
  const [hasManuallyEdited, setHasManuallyEdited] = useState(false);
  const [showPublishedReply, setShowPublishedReply] = useState(false);

  const { markAsRead, replyToComment, regenerateReply } = useUpdateUserComment({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments-by-post"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update comment");
    },
  });

  const handleMarkAsRead = async () => {
    if (isPending) return;

    if (isOffline) {
      toast.error("You're offline. Please check your connection.");
      return;
    }

    setIsPending(true);
    try {
      await markAsRead(comment.bentoCommentId, !comment.isRead);
      toast.success(comment.isRead ? "Marked as unread" : "Marked as done");
    } catch {
      // Error handled by onError callback
    } finally {
      setIsPending(false);
    }
  };

  const handleStartReply = () => {
    setReplyMode("reply");
    setReplyText("");
    setHasUsedAiReply(false);
  };

  // Reset AI reply status when user manually types
  const handleReplyTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    // If user manually edits the text after AI generation, mark as manually edited
    if (hasUsedAiReply && !hasManuallyEdited && newValue !== aiGeneratedText) {
      setHasManuallyEdited(true);
    }
    setReplyText(newValue);
  };

  const handleSendReply = async () => {
    if (isSendingReply || !replyText.trim()) return;

    if (isOffline) {
      toast.error("You're offline. Please check your connection.");
      return;
    }

    setIsSendingReply(true);
    try {
      await replyToComment(comment.bentoCommentId, replyText.trim());
      toast.success("Reply sent successfully");
      setReplyText("");
      setReplyMode("none");
      setHasUsedAiReply(false);
    } catch {
      // Error handled by onError callback
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleAIReply = async () => {
    if (isOffline) {
      toast.error("You're offline. Please check your connection.");
      return;
    }

    // Always generate a fresh AI reply
    setIsGeneratingAI(true);
    try {
      const generatedReply = await regenerateReply(comment.bentoCommentId);
      setReplyText(generatedReply);
      setAiGeneratedText(generatedReply);
      setHasUsedAiReply(true);
      setHasManuallyEdited(false);
    } catch {
      toast.error("Failed to generate AI reply");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleRegenerateReply = async () => {
    if (isOffline) {
      toast.error("You're offline. Please check your connection.");
      return;
    }

    setIsGeneratingAI(true);
    try {
      const generatedReply = await regenerateReply(comment.bentoCommentId);
      setReplyText(generatedReply);
      setAiGeneratedText(generatedReply);
      setHasUsedAiReply(true);
      setHasManuallyEdited(false);
    } catch {
      toast.error("Failed to regenerate AI reply");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleCancelReply = () => {
    setReplyText("");
    setReplyMode("none");
    setHasUsedAiReply(false);
    setAiGeneratedText("");
    setHasManuallyEdited(false);
  };

  const isLoading = isSendingReply || isGeneratingAI;

  return (
    <div className="rounded-2xl p-5 bg-white/30 dark:bg-white/8 border border-white/30 dark:border-white/7">
      {/* Header: Avatar, Username, Time, Sentiment */}
      <div className="flex items-center gap-3 mb-3">
        <Avatar className="w-12 h-12 flex-shrink-0">
          <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-sm font-medium">
            {getInitials(comment.commentedByUsername)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-base font-medium mb-1">{comment.commentedByUsername}</p>
            {comment.isReplyPublished && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-[10px] font-medium">
                <CheckCircle2 className="h-3 w-3" />
                Replied
              </span>
            )}
          </div>
          <p className="text-muted-foreground text-sm flex items-center gap-2">
            <Clock className="w-4 h-4" /> {formatCommentTime(comment.commentedOnUtc)}
          </p>
        </div>
        <div className={`rounded-full px-3 py-2 text-sm border flex items-center gap-1 ${sentimentConfig.className}`}>
          {sentimentConfig.emoji} {sentimentConfig.label}
        </div>
      </div>

      {/* Comment Text */}
      <div className="mt-5 rounded-2xl bg-[#B1BFDA33] dark:bg-white/10 p-6">
        <p className="text-primary text-sm">{comment.commentText}</p>
      </div>

      {/* Comment Image */}
      {comment?.commentImageUrl && (
        <div className="mt-3 rounded-xl overflow-hidden bg-white/20 dark:bg-white/5 aspect-video relative">
          <Image
            src={comment?.commentImageUrl}
            alt="Comment image"
            fill
            className="object-cover cursor-pointer hover:opacity-90 transition-opacity"
            unoptimized
          />
        </div>
      )}

      {/* Comment Video */}
      {comment?.commentVideoUrl && (
        <div className="mt-3 rounded-xl overflow-hidden bg-white/20 dark:bg-white/5">
          <video src={comment?.commentVideoUrl} controls className="w-full h-auto max-w-full sm:max-w-md rounded-xl">
            Your browser does not support the video tag.
          </video>
        </div>
      )}

      {/* Published Replies (from children) */}
      {childReplies.length > 0 && replyMode === "none" && (
        <div className="mt-3">
          <button
            onClick={() => setShowPublishedReply(!showPublishedReply)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {showPublishedReply ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            <span>{childReplies.length === 1 ? "1 reply" : `${childReplies.length} replies`}</span>
          </button>
          {showPublishedReply && (
            <div className="mt-2 space-y-2">
              {childReplies.map((child) => (
                <div
                  key={child.bentoCommentId}
                  className="rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-xs font-medium text-primary">
                      {child.isOwnAccountReply ? "Your Reply" : child.commentedByUsername}
                    </span>
                    {child.isOwnAccountReply && (
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded ${
                          child.replyAuthorType === ReplyAuthorType.AI
                            ? "text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30"
                            : "text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30"
                        }`}
                      >
                        {child.replyAuthorType === ReplyAuthorType.AI ? "AI" : "User"}
                      </span>
                    )}
                    {!isEpochTimestamp(child.commentedOnUtc) && (
                      <span className="text-xs text-muted-foreground ml-auto">
                        {formatCommentTime(child.commentedOnUtc)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-700 dark:text-slate-300">{child.commentText}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action Buttons / Reply Input */}
      <div className="mt-5">
        {replyMode !== "none" ? (
          <div className="space-y-3">
            {/* Reply Header */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Reply className="h-4 w-4" />
              <span>Reply to comment</span>
            </div>

            {/* Textarea */}
            <Textarea
              value={replyText}
              onChange={handleReplyTextChange}
              placeholder={isGeneratingAI ? "Generating AI reply..." : "Type your reply..."}
              disabled={isLoading}
              className="min-h-[80px] resize-none rounded-xl bg-white/35 dark:bg-white/10 border-0 p-4 text-sm focus-visible:ring-1 focus-visible:ring-primary/50"
            />

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              {/* AI Reply Button - Only shows when AI hasn't been used yet or user has manually edited */}
              {(!hasUsedAiReply || hasManuallyEdited) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleAIReply}
                  disabled={isLoading}
                  className="h-[38px] gap-2 rounded-full px-4 bg-[#1F263E] dark:bg-white text-white dark:text-black hover:bg-[#1F263E]/80 hover:text-white dark:hover:bg-white/90"
                >
                  {isGeneratingAI ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                  AI Reply
                </Button>
              )}

              {/* Regenerate Button (shows after AI reply used) */}
              {hasUsedAiReply && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRegenerateReply}
                  disabled={isLoading}
                  className="h-[38px] gap-2 rounded-full px-4 bg-white/35 dark:bg-white/10"
                >
                  {isGeneratingAI ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  Regenerate
                </Button>
              )}

              {/* Send Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSendReply}
                disabled={isLoading || !replyText.trim()}
                className="h-[38px] gap-2 rounded-full px-4"
              >
                {isSendingReply ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Send
              </Button>

              {/* Cancel Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancelReply}
                disabled={isLoading}
                className="h-[38px] w-[38px] rounded-full bg-white/35 dark:bg-white/10 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {/* Reply Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleStartReply}
              className="h-[42px] gap-2 rounded-full px-4 py-[11px] text-sm font-medium leading-none bg-white/35 dark:bg-white/10"
            >
              <Reply className="h-4 w-4" />
              {comment.isReplyPublished ? "Reply Again" : "Reply"}
            </Button>

            {/* AI Reply Button (quick access) */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                handleStartReply();
                // Small delay to let state update, then trigger AI
                setTimeout(handleAIReply, 0);
              }}
              className="h-[42px] gap-2 rounded-full px-4 py-[11px] text-sm font-medium leading-none bg-[#1F263E] dark:bg-white text-white dark:text-black hover:bg-[#1F263E]/80 hover:text-white dark:hover:bg-white/90"
            >
              <Wand2 className="h-4 w-4" />
              AI Reply
            </Button>

            {/* Mark as Done Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAsRead}
              disabled={isPending}
              className={`h-[42px] gap-2 rounded-full px-4 py-[11px] text-sm font-medium leading-none ${
                comment.isRead
                  ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                  : "bg-white/35 dark:bg-white/10"
              }`}
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {comment.isRead ? "Done" : "Mark as Done"}
                </>
              ) : comment.isRead ? (
                <>
                  <CheckCheck className="h-4 w-4 text-green-600 dark:text-green-400" />
                  Done
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Mark as Done
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
