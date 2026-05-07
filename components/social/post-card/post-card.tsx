"use client";

import { Card } from "@/components/ui/card";
import { PostCardProps } from "./types";
import { PostCardProvider } from "./post-card-context";
import { getPlatformConfig } from "./platform-config";
import { PostCardHeader } from "./parts/post-card-header";
import { PostCardAvatar } from "./parts/post-card-avatar";
import { PostCardCaption } from "./parts/post-card-caption";
import { PostCardMedia } from "./parts/post-card-media";
import { PostCardInteractions } from "./parts/post-card-interactions";
import { PostCardSentiment } from "./parts/post-card-sentiment";
import { PostCardStatusBadge } from "./parts/post-card-status-badge";
import { PostCardMenu } from "./parts/post-card-menu";
import { cn } from "@/lib/utils";

function PostCardRoot({
  post,
  children,
  onEdit,
  onDelete,
  onPublishNow,
  onSchedule,
  showMenu = true,
  showSentiment = true,
  className,
  variant = "default",
}: PostCardProps) {
  const config = getPlatformConfig(post.platform);
  const captionPosition = config.captionPosition;

  const cardClassName = cn(
    "w-full overflow-hidden rounded-2xl",
    // Glassmorphic background with gradient
    "bg-gradient-to-br from-blue-50/50 via-purple-50/30 to-pink-50/50",
    "dark:from-blue-950/20 dark:via-purple-950/15 dark:to-pink-950/20",
    "border border-blue-100/50 dark:border-blue-800/30",
    // Red glow for flagged posts (moderationStatus === 2)
  post.moderationStatus === 2 && [
    "border-red-400 dark:border-red-500",
    "shadow-[0_0_15px_rgba(239,68,68,0.4)]",
    "dark:shadow-[0_0_15px_rgba(239,68,68,0.3)]",
  ],
    variant === "compact" && "max-w-[24rem]",
    className
  );

  return (
    <PostCardProvider
      post={post}
      onEdit={onEdit}
      onDelete={onDelete}
      onPublishNow={onPublishNow}
      onSchedule={onSchedule}
    >
      <Card className={cardClassName}>
        {/* Header: Avatar + Name + Time + StatusBadge + Menu */}
        <PostCardHeader showMenu={showMenu} />

        {/* Caption BEFORE media (Facebook, X) */}
        {captionPosition === "before-media" && post.caption && (
          <PostCardCaption />
        )}

        {/* Media */}
        {post.media && <PostCardMedia />}

        {/* Interaction buttons slot */}
        {children && <PostCardInteractions>{children}</PostCardInteractions>}

        {/* Caption AFTER media (Instagram, TikTok, YouTube) */}
        {captionPosition === "after-media" && post.caption && (
          <PostCardCaption withAccountName />
        )}

        {/* Sentiment Analysis (collapsible) */}
        {showSentiment && post.sentimentAnalysis && <PostCardSentiment />}
      </Card>
    </PostCardProvider>
  );
}

// Attach sub-components for compound pattern
export const PostCard = Object.assign(PostCardRoot, {
  Header: PostCardHeader,
  Avatar: PostCardAvatar,
  Caption: PostCardCaption,
  Media: PostCardMedia,
  Interactions: PostCardInteractions,
  Sentiment: PostCardSentiment,
  StatusBadge: PostCardStatusBadge,
  Menu: PostCardMenu,
});
