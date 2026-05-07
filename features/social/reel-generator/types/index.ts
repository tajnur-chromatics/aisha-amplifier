// biome-ignore lint: Dead code
export type ReelStatus = "Pending" | "Processing" | "Completed" | "Failed" | "Cancelled";

export type VisualStyleType = "Cinematic" | "Minimal" | "Vibrant" | "Dark & Moody" | "Retro" | "Modern";

export type ReelTypeType =
  | "Motivational"
  | "Educational"
  | "Entertainment"
  | "Product Showcase"
  | "Behind the Scenes"
  | "Testimonial";

export type TextPositionType = "Top" | "Center" | "Bottom";

export type HookStyleType = "Question" | "Statement" | "Statistic" | "Story";

export type AspectRatioType = "9:16" | "1:1" | "16:9" | "4:5";

export interface CustomReelGenerator {
  customReelGeneratorId: number;
  userId: number;
  topic: string;
  scriptOrNarration: string;
  durationSeconds: number;
  referenceImageUrl: string;
  referenceVideoUrl: string;
  visualStyle: VisualStyleType;
  colorPalette: string;
  reelType: ReelTypeType;
  includeTextOverlay: boolean;
  textOverlayContent: string;
  textPosition: TextPositionType;
  includeMusic: boolean;
  musicMood: string;
  includeVoiceover: boolean;
  voiceoverText: string;
  platformJson: string; // JSON array of platforms
  aspectRatio: AspectRatioType;
  addHook: boolean;
  hookStyle: HookStyleType;
  addCTA: boolean;
  ctaText: string;
  transitions: string;
  specialEffects: string;
  autoCaptions: boolean;
  generatedVideoUrl: string | null;
  thumbnailUrl: string | null;
  generatedOnUtc: string | null;
  status: ReelStatus;
  isFavorite: boolean;
  userNotes: string;
}

export interface CreateCustomReelGeneratorRequest {
  topic: string;
  scriptOrNarration: string;
  durationSeconds: number;
  referenceImageUrl: string;
  referenceVideoUrl: string;
  visualStyle: VisualStyleType;
  colorPalette: string;
  reelType: ReelTypeType;
  includeTextOverlay: boolean;
  textOverlayContent: string;
  textPosition: TextPositionType;
  includeMusic: boolean;
  musicMood: string;
  includeVoiceover: boolean;
  voiceoverText: string;
  platformJson: string;
  aspectRatio: AspectRatioType;
  addHook: boolean;
  hookStyle: HookStyleType;
  addCTA: boolean;
  ctaText: string;
  transitions: string;
  specialEffects: string;
  autoCaptions: boolean;
  userNotes: string;
}

export interface UpdateCustomReelGeneratorRequest extends CreateCustomReelGeneratorRequest {
  customReelGeneratorId: number;
  userId: number;
  generatedVideoUrl: string | null;
  thumbnailUrl: string | null;
  generatedOnUtc: string | null;
  status: ReelStatus;
  isFavorite: boolean;
}

export interface GetCustomReelGeneratorsParams {
  PageNumber?: number;
  PageSize?: number;
}

export interface PaginationInfo {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface GetCustomReelGeneratorsResponse {
  data: CustomReelGenerator[];
  pagination: PaginationInfo;
}

export interface CustomReelGeneratorResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

// Connected Pages Types (shared with other generators)
export interface ConnectedPage {
  userPageTokenId: number;
  pageId: string;
  pageName: string;
  pageProfilePicUrl?: string;
  instagramUserId?: string;
  instagramUsername?: string;
  instagramProfilePicUrl?: string;
  connectedAtUtc: string;
  isActive: boolean;
  loginMethod: "facebook" | "meta" | "instagram" | "tiktok";
}

// Publish Reel Post Types
export interface PublishReelPostRequest {
  customReelGeneratorId: number;
  caption: string;
  platform: string[]; // lowercase: ["instagram", "facebook", "tiktok"]
  userPageTokenId?: number; // Required when platform includes "instagram" or "facebook"
  userTikTokTokenId?: number; // Required when platform includes "tiktok"
  postType?: string; // "normal" or "story" - only applies to Instagram-only posts
}

export interface PublishReelPostResponse {
  isSuccess: boolean;
  message: string;
  // eslint-disable-next-line
  data?: any;
  errors?: Record<string, string[]>;
}
