"use client";

import { MessageCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { CommentCard } from "@/features/content-hub/components/ui/comment-card";
import { useCommentsByPost } from "@/features/content-hub/hooks/use-comments-by-post";
import { PlatformType } from "@/features/content-hub/types/content-hub-analytics.types";
import { getChildComments } from "@/features/engagement-center/utils/thread-utils";

const PLATFORM_TYPE_MAP: Record<string, PlatformType> = {
  facebook: PlatformType.Facebook,
  instagram: PlatformType.Instagram,
  tiktok: PlatformType.TikTok,
};

interface DetailSheetCommentsProps {
  platform: string;
  platformUID: string | null;
  isPublished: boolean;
  enabled: boolean;
}

export function DetailSheetComments({ platform, platformUID, isPublished, enabled }: DetailSheetCommentsProps) {
  const isFacebook = platform === "facebook";
  const platformType = PLATFORM_TYPE_MAP[platform] ?? PlatformType.Facebook;

  const {
    comments,
    threadMap,
    isLoading: isLoadingComments,
    totalComments,
  } = useCommentsByPost({
    postId: isFacebook ? platformUID : undefined,
    mediaId: !isFacebook ? platformUID : undefined,
    platformType,
    enabled: enabled && isPublished && !!platformUID,
  });

  if (!isPublished) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
        <MessageCircle className="h-12 w-12 mb-2 opacity-50" />
        <p className="text-sm">Comments will appear after the post is published</p>
      </div>
    );
  }

  if (isLoadingComments) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-start gap-3">
            <Skeleton className="h-8 w-8 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (comments?.length > 0) {
    return (
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">
          {totalComments ?? 0} {totalComments === 1 ? "Comment" : "Comments"}
        </h3>
        {comments.map((comment) => (
          <CommentCard
            key={comment.bentoCommentId}
            comment={comment}
            childReplies={getChildComments(threadMap, comment.commentId)}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
      <MessageCircle className="h-12 w-12 mb-2 opacity-50" />
      <p className="text-sm">No comments yet</p>
    </div>
  );
}
