// biome-ignore lint: Dead code
// Base types for API responses
export interface ApiResponse<T = null> {
  id: number;
  data: T;
  isSuccess: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

// Enums and literal types
export type ImageStatus = "Pending" | "Processing" | "Completed" | "Failed" | "Cancelled";
export type MoodType = "Energetic" | "Calm" | "Professional" | "Fun" | "Dramatic" | "Minimalist";
export type ArtStyleType =
  | "Realistic"
  | "Illustration"
  | "3D Render"
  | "Watercolor"
  | "Oil Painting"
  | "Digital Art"
  | "Minimalist"
  | "Abstract";
export type CompositionType = "Rule-of-thirds" | "Centered" | "Symmetrical" | "Asymmetrical" | "Leading-lines";
export type LightingType =
  | "Golden-hour natural light"
  | "Studio lighting"
  | "Soft diffused"
  | "Dramatic shadows"
  | "Backlit"
  | "Natural daylight";
export type ViewAngleType = "Eye-level" | "Low angle" | "High angle" | "Bird's eye view" | "Dutch angle";
export type AspectRatioType = "1:1" | "4:5" | "16:9" | "9:16" | "3:4" | "4:3";
export type QualityType = "SD" | "HD" | "UHD" | "4K";
export type PlatformType = "Instagram" | "Facebook" | "Twitter" | "LinkedIn" | "Pinterest" | "TikTok";
export type PostTypeType = "Feed" | "Story" | "Reel" | "Carousel";
export type TextStyleType =
  | "Bold modern sans-serif"
  | "Elegant serif"
  | "Handwritten"
  | "Minimal"
  | "Graffiti"
  | "Retro";

// Main entity
export interface CustomImageGenerator {
  customImageGeneratorId: number;
  userId: number;
  prompt: string;
  negativePrompt: string;
  referenceImageUrl: string;
  referenceStrength: number; // 0.0 to 1.0
  mood: MoodType;
  artStyle: ArtStyleType;
  colorScheme: string;
  composition: CompositionType;
  lighting: LightingType;
  viewAngle: ViewAngleType;
  aspectRatio: AspectRatioType;
  quality: QualityType;
  count: number; // Number of images to generate
  mainSubject: string;
  background: string;
  includeText: boolean;
  textContent?: string;
  textStyle?: TextStyleType;
  platform: PlatformType;
  postType: PostTypeType;
  removeBackground: boolean;
  effects: string;
  creativityLevel: number; // 0.0 to 1.0
  brandColors: string; // Comma-separated hex colors
  brandStyle: string;
  generatedImageUrlsJson: string; // JSON stringified array
  generatedOnUtc: string | null;
  modelUsed: string | null;
  actualPromptUsed: string | null;
  status: ImageStatus;
  failureReason: string | null;
  isFavorite: boolean;
  userNotes: string;
}

// Request types
export interface CreateCustomImageGeneratorRequest {
  prompt: string;
  negativePrompt: string;
  referenceImageUrl: string;
  referenceStrength: number;
  mood: MoodType;
  artStyle: ArtStyleType;
  colorScheme: string;
  composition: CompositionType;
  lighting: LightingType;
  viewAngle: ViewAngleType;
  aspectRatio: AspectRatioType;
  quality: QualityType;
  count: number;
  mainSubject: string;
  background: string;
  includeText: boolean;
  textContent?: string;
  textStyle?: TextStyleType;
  platform: PlatformType;
  postType: PostTypeType;
  removeBackground: boolean;
  effects: string;
  creativityLevel: number;
  brandColors: string;
  brandStyle: string;
  userNotes: string;
}

export interface UpdateCustomImageGeneratorRequest extends CreateCustomImageGeneratorRequest {
  customImageGeneratorId: number;
  userId: number;
  generatedImageUrlsJson: string;
  generatedOnUtc: string | null;
  modelUsed: string | null;
  actualPromptUsed: string | null;
  status: ImageStatus;
  failureReason: string | null;
  isFavorite: boolean;
}

export interface GetCustomImageGeneratorsParams {
  pageNumber?: number;
  pageSize?: number;
}

// Response types
export interface PaginationInfo {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface GetCustomImageGeneratorsResponse {
  data: CustomImageGenerator[];
  pagination: PaginationInfo;
}

// Connected Pages Types (shared with custom-post-generator)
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

// Publish Image Post Types
export interface PublishImagePostRequest {
  customImageGeneratorId: number;
  caption: string;
  platform: string[]; // lowercase: ["instagram", "facebook"]
  userPageTokenId: number;
  postType?: string; // "normal" or "story" - only applies to Instagram-only posts
}

export interface PublishImagePostResponse {
  isSuccess: boolean;
  message: string;
  // eslint-disable-next-line
  data?: any;
  errors?: Record<string, string[]>;
}
