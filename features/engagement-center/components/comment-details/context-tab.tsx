"use client";

import { UserCommentOnSocialAPI } from "@/features/engagement-center/types/aisha-comment-types";
import { EngagementCenterPostCard } from "../post-card";
import { CommentThreadItem } from "./comment-thread-item";

interface CommentContextTabProps {
  comment: UserCommentOnSocialAPI;
  childComments: UserCommentOnSocialAPI[];
  replyTargetId: number | null;
  onEditReply: (comment: UserCommentOnSocialAPI) => void;
  deletingCommentId: number | null;
  onDeleteReply: (comment: UserCommentOnSocialAPI) => void;
  onUseReply: (text: string) => void;
  onRegenerate: (comment: UserCommentOnSocialAPI) => void;
  regeneratingCommentId: number | null;
  updatingCommentId: number | null;
  onResolveCritical: (comment: UserCommentOnSocialAPI) => void;
}

export function CommentContextTab({
  comment,
  childComments,
  replyTargetId,
  onEditReply,
  deletingCommentId,
  onDeleteReply,
  onUseReply,
  onRegenerate,
  regeneratingCommentId,
  updatingCommentId,
  onResolveCritical,
}: CommentContextTabProps) {
  return (
    <div className="space-y-4">
      {/* Post Preview */}
      <div className="bg-[#B1BFDA33] dark:bg-white/5 rounded-lg p-3 w-3/5">
        <EngagementCenterPostCard comment={comment} />
      </div>

      {/* Parent Comment */}
      <CommentThreadItem
        comment={comment}
        isReplyTarget={replyTargetId === comment.bentoCommentId}
        isDeleting={deletingCommentId === comment.bentoCommentId}
        onEditReply={onEditReply}
        onDeleteReply={onDeleteReply}
        onUseReply={onUseReply}
        onRegenerate={onRegenerate}
        isGeneratingAI={regeneratingCommentId === comment.bentoCommentId}
        isUpdating={updatingCommentId === comment.bentoCommentId}
        onResolveCritical={onResolveCritical}
      />

      {/* Child Comments (Thread) */}
      {childComments.map((child) => (
        <CommentThreadItem
          key={child.bentoCommentId}
          comment={child}
          isChild
          isReplyTarget={replyTargetId === child.bentoCommentId}
          isDeleting={deletingCommentId === child.bentoCommentId}
          onEditReply={onEditReply}
          onDeleteReply={onDeleteReply}
          onUseReply={onUseReply}
          onRegenerate={onRegenerate}
          isGeneratingAI={regeneratingCommentId === child.bentoCommentId}
          isUpdating={updatingCommentId === child.bentoCommentId}
          onResolveCritical={onResolveCritical}
        />
      ))}

      <br />
    </div>
  );
}
