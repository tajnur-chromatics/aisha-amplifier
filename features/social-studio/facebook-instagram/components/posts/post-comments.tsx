"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useFacebookComments } from "@/features/social/collected-posts/hooks/use-facebook-comments";
import { useInstagramComments } from "@/features/social/collected-posts/hooks/use-instagram-comments";
import { FacebookComment, InstagramComment } from "@/features/social/collected-posts/types";
import { formatDistanceToNow } from "date-fns";
import { FileText } from "lucide-react";

interface PostCommentsProps {
  platform: "facebook" | "instagram";
  postId: number;
  postType?: string;
}

export default function PostComments({ platform, postId, postType }: PostCommentsProps) {
  // Use appropriate hook based on platform
  const { data: fbComments, isLoading: fbLoading } = useFacebookComments({
    facebookPostDataId: platform === "facebook" ? postId : null,
    enabled: platform === "facebook",
  });

  const { data: igComments, isLoading: igLoading } = useInstagramComments({
    instagramPostDataId: platform === "instagram" ? postId : null,
    enabled: platform === "instagram",
  });

  const isLoading = platform === "facebook" ? fbLoading : igLoading;
  const comments = platform === "facebook" ? fbComments : igComments;

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  if (!comments || comments.length === 0) {
    return (
      <div className="py-8 text-center">
        <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">No comments yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Comments Header for Facebook */}
      {platform === "facebook" && postType !== "status" && (
        <div className="text-sm text-muted-foreground">
          {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-3">
        {comments.map((comment) => {
          const fbComment = comment as FacebookComment;
          const igComment = comment as InstagramComment;

          const username = platform === "facebook"
            ? fbComment.commenterUsername
            : igComment.commenterUsername;

          const commentText = platform === "facebook"
            ? fbComment.commentData
            : igComment.commentData;

          const timestamp = platform === "facebook"
            ? fbComment.commentedOn
            : igComment.timestamp;

          const userInitial = username?.charAt(0)?.toUpperCase() || "U";

          return (
            <div
              key={
                platform === "facebook"
                  ? fbComment.facebookCommentDataId
                  : igComment.instagramCommentDataId
              }
              className="flex gap-3"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs bg-primary/10 text-primary font-medium">
                  {userInitial}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                {platform === "facebook" ? (
                  // Facebook comment style
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-3 py-2">
                    <p className="font-semibold text-sm">{username}</p>
                    <p className="text-sm">{commentText}</p>
                  </div>
                ) : (
                  // Instagram comment style
                  <div className="space-y-1">
                    <p className="text-sm">
                      <span className="font-semibold mr-2">{username}</span>
                      {commentText}
                    </p>
                  </div>
                )}

                <p className="text-xs text-muted-foreground mt-1 ml-1">
                  {formatDistanceToNow(new Date(timestamp), { addSuffix: true })}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}