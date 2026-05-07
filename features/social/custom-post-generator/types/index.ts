// biome-ignore lint: Dead code
/**
 * Custom Post Generator Types
 * Defines the structure for custom post generation configuration
 */

// Enums and Constants
export type ToneType = "Friendly" | "Professional" | "Casual" | "Formal" | "Humorous" | "Inspirational" | "Educational";

export type GenderType = "Male" | "Female" | "All" | "Other";

export type CallToActionType = "Engagement" | "VisitWebsite" | "ShopNow" | "LearnMore" | "SignUp" | "Custom";

export type ContentStyleType = "Story" | "Educational" | "Promotional" | "Inspirational" | "News" | "Tutorial";

export type PlatformType = "Instagram" | "Facebook" | "Twitter" | "LinkedIn" | "TikTok";

export type PostStatus = "Pending" | "Processing" | "Completed" | "Failed" | "Cancelled";

// Sentiment Analysis Interfaces
export interface AudienceInsights {
  location_preference: string[];
  age_range: string;
  gender_focus: string[];
}

export interface SentimentAnalysis {
  probable_engagement: string;
  trend_prediction_score: number;
  best_posting_time: string[];
  audience: AudienceInsights;
}

// Main Entity Interface
export interface CustomPostGenerator {
  customPostGeneratorId: number;
  userId: number;
  topic: string;
  additionalContext: string;
  tone: ToneType;
  customTone: string;
  postLanguage: string;
  wordCount: number;
  targetAudience: string;
  ageGroup: string;
  gender: GenderType;
  includeHashtags: boolean;
  maxHashtags: number;
  customHashtags: string;
  includeEmojis: boolean;
  includeCallToAction: boolean;
  callToActionType: CallToActionType;
  customCTA: string;
  platformJson: string; // JSON stringified array
  contentStyle: ContentStyleType;
  addPersonalTouch: boolean;
  keywords: string;
  avoidWords: string;
  generatedContent: string | null;
  generatedOnUtc: string | null;
  isFavorite: boolean;
  userNotes: string;
  sentimentAnalysisJson: string | null; // JSON stringified sentiment analysis
  userPageTokenId: number | null;
  status?: PostStatus;
}

// Request Types
export interface CreateCustomPostGeneratorRequest {
  topic: string;
  additionalContext: string;
  tone: ToneType;
  customTone: string;
  postLanguage: string;
  wordCount: number;
  targetAudience?: string;
  ageGroup: string;
  gender: GenderType;
  includeHashtags: boolean;
  maxHashtags: number;
  customHashtags: string;
  includeEmojis: boolean;
  includeCallToAction: boolean;
  callToActionType: CallToActionType;
  customCTA: string;
  platformJson: string;
  contentStyle: ContentStyleType;
  addPersonalTouch: boolean;
  keywords: string;
  avoidWords: string;
  userNotes: string;
}

export interface UpdateCustomPostGeneratorRequest extends CreateCustomPostGeneratorRequest {
  customPostGeneratorId: number;
  userId: number;
  generatedContent: string | null;
  generatedOnUtc: string | null;
  isFavorite: boolean;
  sentimentAnalysisJson: string | null;
  userPageTokenId: number | null;
}

// Response Types
export interface CustomPostGeneratorResponse {
  id: number;
  data: CustomPostGenerator | null;
  isSuccess: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

export interface PaginationInfo {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface CustomPostGeneratorListResponse {
  data: CustomPostGenerator[];
  pagination: PaginationInfo;
}

// Form-specific types
export interface CustomPostGeneratorFormValues {
  topic: string;
  additionalContext: string;
  tone: ToneType;
  customTone: string;
  postLanguage: string;
  wordCount: number;
  targetAudience: string;
  ageGroup: string;
  gender: GenderType;
  includeHashtags: boolean;
  maxHashtags: number;
  customHashtags: string;
  includeEmojis: boolean;
  includeCallToAction: boolean;
  callToActionType: CallToActionType;
  customCTA: string;
  platforms: PlatformType[]; // Array form for easier form handling
  contentStyle: ContentStyleType;
  addPersonalTouch: boolean;
  keywords: string;
  avoidWords: string;
  userNotes: string;
}

// Query Parameters
export interface GetCustomPostGeneratorsParams {
  pageNumber?: number;
  pageSize?: number;
}

// Utility type for platform parsing
export interface PlatformHelper {
  parse: (jsonString: string) => PlatformType[];
  stringify: (platforms: PlatformType[]) => string;
}

// Connected Pages Types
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

// Publish Post Types
export interface PublishPostRequest {
  customPostGeneratorId: number;
  userPageTokenId: number;
}

export interface PublishPostResponse {
  isSuccess: boolean;
  message: string;
  // eslint-disable-next-line
  data?: any;
  errors?: Record<string, string[]>;
}
