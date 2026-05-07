"use client";

import { CommentWithPost } from "../../types/aisha-comment-types";
import { FacebookPostCard } from "./facebook-post-card";
import { InstagramPostCard } from "./instagram-post-card";
import { TiktokPostCard } from "./tiktok-post-card";

interface EngagementCenterPostCardProps {
  comment: CommentWithPost;
}

export function EngagementCenterPostCard({ comment }: EngagementCenterPostCardProps) {
  const platform = comment.platform?.toString().toLowerCase();
  switch (platform) {
    case "facebook":
      return comment.postPlatformLink ? <FacebookPostCard postLink={comment.postPlatformLink} /> : null;
    case "instagram":
      return comment.postPlatformLink ? <InstagramPostCard postLink={comment.postPlatformLink} /> : null;
    case "tiktok":
      return <TiktokPostCard comment={comment} />;
    default:
      return null;
  }
}
