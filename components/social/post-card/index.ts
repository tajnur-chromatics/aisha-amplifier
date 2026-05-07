// Main component
export { PostCard } from "./post-card";

// Context
export { PostCardProvider, usePostCard } from "./post-card-context";

// Platform config
export { PLATFORM_CONFIG, getPlatformConfig } from "./platform-config";

// Types
export type {
  SocialPlatform,
  PostStatus,
  MediaType,
  CaptionPosition,
  SentimentAnalysis,
  PostMediaData,
  PostCardData,
  PostCardProps,
  PostCardContextValue,
  PlatformConfig,
  PostCardHeaderProps,
  PostCardAvatarProps,
  PostCardCaptionProps,
  PostCardMediaProps,
  PostCardInteractionsProps,
  PostCardSentimentProps,
  PostCardMenuProps,
  PostCardStatusBadgeProps,
  InteractionButtonProps,
} from "./types";

export { mapNumericStatus, NumericStatusMap } from "./types";

// Sub-components (for advanced usage)
export { PostCardHeader } from "./parts/post-card-header";
export { PostCardAvatar } from "./parts/post-card-avatar";
export { PostCardCaption } from "./parts/post-card-caption";
export { PostCardMedia } from "./parts/post-card-media";
export { PostCardInteractions } from "./parts/post-card-interactions";
export { PostCardSentiment } from "./parts/post-card-sentiment";
export { PostCardStatusBadge } from "./parts/post-card-status-badge";
export { PostCardMenu } from "./parts/post-card-menu";

// Pre-built platform interactions
export { InteractionButton } from "./interactions/interaction-button";
export { FacebookInteractions } from "./interactions/facebook-interactions";
export { InstagramInteractions } from "./interactions/instagram-interactions";
export { TikTokInteractions } from "./interactions/tiktok-interactions";
export { YouTubeInteractions } from "./interactions/youtube-interactions";
export { XInteractions } from "./interactions/x-interactions";

// Utilities
export { getTimeDisplay } from "./utils/time-display";
export {
  parseMediaUrls,
  getPrimaryMediaUrl,
  toPostCardMedia,
  inferMediaType,
} from "./utils/media-parser";
