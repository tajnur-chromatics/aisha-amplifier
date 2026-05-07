import { ReactNode } from "react";

// Platform types
export type SocialPlatform = "facebook" | "instagram" | "tiktok" | "youtube" | "x";
export type PostStatus = "draft" | "scheduled" | "published" | "failed" | "cancelled";
export type MediaType = "image" | "video" | "carousel" | "reel";
export type CaptionPosition = "before-media" | "after-media";

// Sentiment Analysis (matches existing format from features/users/types)
export interface SentimentAnalysis {
  probable_engagement: string;
  trend_prediction_score: number;
  best_posting_time: string[];
  audience: {
    location_preference: string[];
    age_range: string;
    gender_focus: string[];
  };
}

// Media data structure
export interface PostMediaData {
  type: MediaType;
  url: string;
  urls?: string[];
  thumbnailUrl?: string;
}

// Main post data structure
export interface PostCardData {
  id: string | number;
  platform: SocialPlatform;

  // Account info
  accountName: string;
  accountAvatar?: string;

  // Content
  caption?: string;
  media?: PostMediaData;

  // Status & timestamps
  status: PostStatus;
  scheduledAt?: string;
  publishedAt?: string;
  createdAt?: string;

  // Moderation
  moderationStatus?: number; // 0=Pending, 1=Approved, 2=Flagged, 3=Rejected

  // Optional
  sentimentAnalysis?: SentimentAnalysis;
  permalink?: string;
}

// Component props
export interface PostCardProps {
  post: PostCardData;
  children?: ReactNode;

  // Actions
  onEdit?: (post: PostCardData) => void;
  onDelete?: (id: string | number) => void;
  onPublishNow?: (post: PostCardData) => void;
  onSchedule?: (post: PostCardData) => void;

  // Feature toggles
  showMenu?: boolean;
  showSentiment?: boolean;

  // Styling
  className?: string;
  variant?: "default" | "compact";
}

// Context value
export interface PostCardContextValue {
  post: PostCardData;
  config: PlatformConfig;
  onEdit?: (post: PostCardData) => void;
  onDelete?: (id: string | number) => void;
  onPublishNow?: (post: PostCardData) => void;
  onSchedule?: (post: PostCardData) => void;
}

// Platform configuration
export interface PlatformConfig {
  id: SocialPlatform;
  displayName: string;
  Logo: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  avatarClass: string;
  captionPosition: CaptionPosition;
}

// Sub-component props
export interface PostCardHeaderProps {
  showMenu?: boolean;
  className?: string;
}

export interface PostCardAvatarProps {
  showPlatformBadge?: boolean;
  className?: string;
}

export interface PostCardCaptionProps {
  withAccountName?: boolean;
  maxLength?: number;
  className?: string;
}

export interface PostCardMediaProps {
  className?: string;
}

export interface PostCardInteractionsProps {
  children?: ReactNode;
  className?: string;
}

export interface PostCardSentimentProps {
  defaultExpanded?: boolean;
  className?: string;
}

export interface PostCardMenuProps {
  className?: string;
}

export interface PostCardStatusBadgeProps {
  status?: PostStatus;
  size?: "sm" | "default";
  className?: string;
}

// Interaction button props (for pre-built interactions)
export interface InteractionButtonProps {
  icon: React.ComponentType<{ className?: string }>;
  label?: ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

// Numeric status mapping (for compatibility with existing PostStatus enum)
export const NumericStatusMap: Record<number, PostStatus> = {
  0: "draft",
  1: "scheduled",
  2: "published",
  3: "failed",
  4: "cancelled",
};

export function mapNumericStatus(status: number): PostStatus {
  return NumericStatusMap[status] ?? "draft";
}
