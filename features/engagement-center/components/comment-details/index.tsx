"use client";

import { MessageSquare } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CommentAuditCard } from "@/features/engagement-center/components/comment-audit-card";
import { useComment } from "@/features/engagement-center/hooks/use-comment";
import { useInteractionHistory } from "@/features/engagement-center/hooks/use-interaction-history";
import { useUpdateUserComment } from "@/features/engagement-center/hooks/use-update-user-comment";
import type { UserCommentOnSocialAPI } from "@/features/engagement-center/types/aisha-comment-types";
import { COMMENT_DETAILS_TABS } from "@/features/engagement-center/utils/constants";
import { getChildComments, type ThreadMap } from "@/features/engagement-center/utils/thread-utils";
import { getErrorMessage } from "@/utils/error";
import { markAsReviewedCritical } from "../../services/aisha-comment.service";
import { CommentAIInsightTab } from "./ai-insight-tab";
import { CommentContextTab } from "./context-tab";
import { CommentDetailsHeader } from "./header";
import { InteractionHistoryTab } from "./interaction-history-tab";
import { CommentReplySection } from "./reply-section";
import { SentinelTab } from "./sentinel-tab";

interface CommentDetailsProps {
  comment: UserCommentOnSocialAPI | null;
  commentId?: number | null;
  threadMap?: ThreadMap;
  className?: string;
  onClose?: () => void;
}

export function CommentDetails({
  comment: listComment,
  commentId,
  threadMap,
  className = "",
  onClose,
}: CommentDetailsProps) {
  // Use commentId prop as fallback when the comment disappears from the filtered list
  // (e.g. replying from the Unread tab marks it as read, removing it from the list)
  const effectiveId = listComment?.bentoCommentId ?? commentId;
  const { comment: fetchedComment, refetch } = useComment(effectiveId);
  const comment = fetchedComment ?? listComment;

  const [replyText, setReplyText] = useState("");
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("context");
  const [replyTargetId, setReplyTargetId] = useState<number | null>(null);
  const [deletingCommentId, setDeletingCommentId] = useState<number | null>(null);
  const [regeneratingCommentId, setRegeneratingCommentId] = useState<number | null>(null);

  // Track the active comment so async callbacks can bail out on stale results
  const activeCommentIdRef = useRef(effectiveId);
  activeCommentIdRef.current = effectiveId;

  // The effective reply target — falls back to the parent comment
  const effectiveTargetId = replyTargetId ?? comment?.bentoCommentId ?? null;

  // Derive child comments: prefer threadMap (from list), fall back to comment.children (from single-comment API)
  const childComments = useMemo(() => {
    if (!comment) return [];
    if (threadMap) {
      const fromMap = getChildComments(threadMap, comment.commentId);
      if (fromMap.length > 0) return fromMap;
    }
    return comment.children ?? [];
  }, [comment, threadMap]);

  // Derive the target username for display
  const replyTargetUsername = useMemo(() => {
    if (!comment || !replyTargetId || replyTargetId === comment.bentoCommentId) {
      return null;
    }
    const child = childComments.find((c) => c.bentoCommentId === replyTargetId);
    return child?.commentedByUsername ?? null;
  }, [comment, replyTargetId, childComments]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftFade, setShowLeftFade] = useState(false);
  const [showRightFade, setShowRightFade] = useState(false);

  const checkOverflow = useCallback(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;
    setShowLeftFade(scrollContainer.scrollLeft > 4);
    setShowRightFade(scrollContainer.scrollLeft + scrollContainer.clientWidth < scrollContainer.scrollWidth - 4);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: Should work regardless
  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    checkOverflow();

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      scrollContainer.scrollLeft += event.deltaY;
      checkOverflow();
    };

    scrollContainer.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", checkOverflow);

    return () => {
      scrollContainer.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", checkOverflow);
    };
  }, [checkOverflow, comment?.bentoCommentId]);

  // Derived state: reset reply/edit state when the selected comment changes.
  // Using the "state during render" pattern instead of useEffect to avoid
  // the extra render cycle and unnecessary-dep lint warnings.
  const [prevCommentId, setPrevCommentId] = useState<number | null | undefined>(effectiveId);
  if (prevCommentId !== effectiveId) {
    setPrevCommentId(effectiveId);
    setReplyText("");
    setIsEditing(false);
    setReplyTargetId(null);
    setDeletingCommentId(null);
    setRegeneratingCommentId(null);
  }

  const { interactions, isLoading: isLoadingHistory } = useInteractionHistory({
    commentedByUserId: comment?.commentedByUserId ?? "",
    userPageTokenId: comment?.userPageTokenId ?? 0,
    enabled: activeTab === "history" && comment !== null,
  });

  const { replyToComment, updateComment, deleteReply, regenerateReply, isUpdating } = useUpdateUserComment({
    onSuccess: () => {
      if (isEditing) {
        toast.success("Reply updated successfully");
        setIsEditing(false);
      } else {
        toast.success("Reply sent successfully");
      }
      setReplyText("");
      setReplyTargetId(null);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send reply");
    },
  });

  const handleResolveCritical = useCallback(
    async (targetComment: UserCommentOnSocialAPI) => {
      try {
        await markAsReviewedCritical(targetComment.bentoCommentId);
        toast.success("Comment marked as reviewed");
        refetch();
      } catch (error) {
        toast.error(getErrorMessage(error) || "Failed to resolve critical comment");
      }
    },
    [refetch],
  );

  const handleSendReply = async () => {
    if (!replyText.trim() || !effectiveTargetId) return;

    try {
      if (isEditing) {
        await updateComment(effectiveTargetId, replyText);
      } else {
        await replyToComment(effectiveTargetId, replyText);
      }

      const targetComment =
        comment?.bentoCommentId === effectiveTargetId
          ? comment
          : childComments.find((c) => c.bentoCommentId === effectiveTargetId);

      if (targetComment?.isCritical) {
        markAsReviewedCritical(targetComment.bentoCommentId)
          .then(() => refetch())
          .catch((error) => {
            toast.error(getErrorMessage(error) || "Failed to resolve critical comment");
          });
      }
    } catch {
      // Error handled by onError callback
    }
  };

  const handleEditReply = useCallback((targetComment: UserCommentOnSocialAPI) => {
    setReplyText(targetComment.reply ?? "");
    setIsEditing(true);
    setReplyTargetId(targetComment.bentoCommentId);
  }, []);

  const handleDeleteReply = useCallback(
    async (targetComment: UserCommentOnSocialAPI) => {
      setDeletingCommentId(targetComment.bentoCommentId);
      try {
        await deleteReply(targetComment.bentoCommentId);
        toast.success("Reply deleted");
      } catch {
        toast.error("Failed to delete reply");
      } finally {
        setDeletingCommentId(null);
      }
    },
    [deleteReply],
  );

  const handleRegenerate = useCallback(
    async (targetComment: UserCommentOnSocialAPI) => {
      const capturedCommentId = activeCommentIdRef.current;
      setIsGeneratingAI(true);
      setRegeneratingCommentId(targetComment.bentoCommentId);
      try {
        const generatedReply = await regenerateReply(targetComment.bentoCommentId);
        // Skip state updates if the user switched to a different comment
        if (activeCommentIdRef.current !== capturedCommentId) return;
        setReplyText(generatedReply);
        setReplyTargetId(targetComment.bentoCommentId);
      } catch {
        toast.error("Failed to generate AI reply");
      } finally {
        setIsGeneratingAI(false);
        setRegeneratingCommentId(null);
      }
    },
    [regenerateReply],
  );

  const handleClearReplyTarget = useCallback(() => {
    setReplyTargetId(null);
  }, []);

  const handleCancelReply = () => {
    setReplyText("");
    setIsEditing(false);
    setReplyTargetId(null);
  };

  // Legacy handler for AI Insight tab (operates on parent comment only)
  const handleAIReplyLegacy = async () => {
    if (!comment) return;
    await handleRegenerate(comment);
  };

  if (!comment) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center text-gray-400">
          <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">Select a comment to view details</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col min-w-0 ${className}`}>
      <CommentDetailsHeader comment={comment} onClose={onClose} />

      <Tabs
        defaultValue="context"
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex-1 flex flex-col overflow-hidden min-w-0 p-4"
      >
        {/* Scrollable tab bar */}
        <div className="relative">
          {showLeftFade && (
            <div className="absolute left-0 top-0 bottom-0 w-6 bg-linear-to-r from-background to-transparent z-10 pointer-events-none rounded-l-full" />
          )}

          <div
            ref={scrollRef}
            onScroll={checkOverflow}
            className="overflow-x-auto rounded-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            <TabsList className="inline-flex w-max min-w-full justify-start bg-[#B1BFDA33] dark:bg-white/5 rounded-full p-1 h-10">
              {COMMENT_DETAILS_TABS.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="font-normal cursor-pointer rounded-full whitespace-nowrap px-3 text-xs sm:text-sm sm:px-4 data-[state=active]:bg-white/55 dark:data-[state=active]:bg-white/10"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {showRightFade && (
            <div className="absolute right-0 top-0 bottom-0 w-6 bg-linear-to-l from-background to-transparent z-10 pointer-events-none rounded-r-full" />
          )}
        </div>

        <TabsContent value="context" className="flex-1 overflow-y-auto mt-4">
          <CommentContextTab
            comment={comment}
            childComments={childComments}
            replyTargetId={replyTargetId}
            onEditReply={handleEditReply}
            deletingCommentId={deletingCommentId}
            onDeleteReply={handleDeleteReply}
            onUseReply={setReplyText}
            onRegenerate={handleRegenerate}
            regeneratingCommentId={regeneratingCommentId}
            updatingCommentId={isUpdating ? effectiveTargetId : null}
            onResolveCritical={handleResolveCritical}
          />
        </TabsContent>

        <TabsContent value="history" className="flex-1 overflow-y-auto mt-4">
          <InteractionHistoryTab isLoadingHistory={isLoadingHistory} interactions={interactions} />
        </TabsContent>

        <TabsContent value="ai-insight" className="flex-1 overflow-y-auto mt-4">
          <CommentAIInsightTab
            comment={comment}
            onUseReply={setReplyText}
            onRegenerate={handleAIReplyLegacy}
            isGenerating={isGeneratingAI}
            isUpdating={isUpdating}
          />
        </TabsContent>

        <TabsContent value="audit" className="flex-1 overflow-y-auto mt-4">
          <CommentAuditCard commentId={comment.bentoCommentId} />
        </TabsContent>

        <TabsContent value="sentinel" className="flex-1 overflow-y-auto mt-2">
          <SentinelTab commentId={comment.bentoCommentId} onOpenInAIInsight={() => setActiveTab("ai-insight")} />
        </TabsContent>
      </Tabs>

      <CommentReplySection
        comment={comment}
        replyText={replyText}
        setReplyText={setReplyText}
        isEditing={isEditing}
        isGeneratingAI={isGeneratingAI}
        isUpdating={isUpdating}
        onSend={handleSendReply}
        onCancel={handleCancelReply}
        onAIReply={handleAIReplyLegacy}
        replyTargetUsername={replyTargetUsername}
        onClearTarget={handleClearReplyTarget}
      />
    </div>
  );
}
