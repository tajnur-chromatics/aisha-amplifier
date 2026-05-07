import { PlatformKey } from "@/features/aisha-scheduler/types/schedule.types";

// Brand entity
export interface Brand {
  brandId: number;
  name: string;
  categories: string;
  description: string;
  logoUrl: string | null;
  bannerMediaUrls: string | null;
  websites: string;
  brandProfile: string | null;
  targetAudience: string | null;
  autonomyType: number | null;
  maxDailyPosts: number;
  brandVoice: string | null;
  creativityRange: number | null;
  riskSensitivity: number | null;
  sensitiveTopics: string | null;
  forbiddenTopics: string | null;
  detectOffensiveLanguage: boolean;
  detectViolence: boolean;
  detectHateSpeech: boolean;
  detectMisinformation: boolean;
  detectPoliticalBias: boolean;
  detectSensitivePersonalInfo: boolean;
  isActive: boolean;
  commentReplyPreference: number;
}

// Request types
export interface CreateBrandRequest {
  name: string;
  categories: string | undefined;
  description?: string | null;
  logoUrl?: string | null;
  bannerMediaUrls?: string | null;
  websites?: string;
  brandProfile?: string | null;
  targetAudience?: string | null;
  autonomyType?: number | null;
  maxDailyPosts?: number;
  brandVoice?: string | null;
  creativityRange?: number | null;
  riskSensitivity?: number | null;
  sensitiveTopics?: string | null;
  forbiddenTopics?: string | null;
  detectOffensiveLanguage?: boolean;
  detectViolence?: boolean;
  detectHateSpeech?: boolean;
  detectMisinformation?: boolean;
  detectPoliticalBias?: boolean;
  detectSensitivePersonalInfo?: boolean;
  commentReplyPreference?: number;
}

export interface UpdateBrandRequest extends CreateBrandRequest {
  brandId: number;
}

// Response types
export interface CreateBrandResponse {
  id: number;
  data: string;
  isSuccess: boolean;
  message: string;
}

// Pagination
export interface PaginationHeader {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface BrandsParams {
  PageNumber?: number;
  PageSize?: number;
}

// Connected Pages
export interface ConnectedPage {
  userPageTokenId: number;
  pageId: string;
  pageName: string;
  pageProfilePicUrl?: string;
  instagramUserId: string;
  instagramUsername: string;
  instagramProfilePicUrl?: string;
  isConnected: boolean;
  isActive: boolean;
  userSocialTokenId: number;
  connectedAtUtc: string;
  brandId: number;
  platform?: PlatformKey;
  loginMethod: "facebook" | "meta" | "instagram" | "tiktok";
}

export interface UserSocialToken {
  userSocialTokenId: number;
  platformUserId: string;
  platformUserLink: string;
  platformUserName: string;
  platformProfilePicUrl?: string;
  isConnected: boolean;
  loginMethod: "facebook" | "meta" | "instagram" | "tiktok";
  connectedPages: ConnectedPage[];
}

// Data Collection Status
export interface DataCollectionStatus {
  userPageTokenId: number;
  pageName: string;
  instagramUsername: string;
  platformUserName: string;
  isDataCollectionDone: boolean;
  isDataAnalysisDone: boolean;
}

// Active Status
export interface ActiveStatusRequest {
  brandIds: number[];
  isActive: boolean;
}

// Autonomy Type enum
export enum AutonomyType {
  Manual = 0,
  SemiAutomatic = 1,
  Automatic = 2,
}

export enum CommentReplyPreference {
  ReplyToAll = 0,
  ReplyToMeaningful = 1,
  CriticalOnly = 2,
}

// Best Content Chart Data
export interface ContentChartEntry {
  platform: string | null;
  contentType: string;
  timePeriod: string;
  avgEngagementRate: number;
}

export interface BestContentChartData {
  contentDailyAverages: ContentChartEntry[];
  platformDailyAverages: ContentChartEntry[];
  platformContentDailyAverages: ContentChartEntry[];
  contentMonthlyAverages: ContentChartEntry[];
  platformMonthlyAverages: ContentChartEntry[];
  platformContentMonthlyAverages: ContentChartEntry[];
}

// Onboarding Status
export interface OnboardingStatusPage {
  platform: "facebook" | "instagram" | "tiktok";
  metaUsername: string;
  pageName: string;
  dataCollected: boolean;
  total: number;
  analyzed: number;
  remaining: number;
  pagePreferenceGenerated: boolean;
  userAiPersonaProfileGenerated: boolean;
  postingPlanGenerated: boolean;
  advanceContentCreationRequestGenerated: boolean;
  bentoSchedulerGenerated: boolean;
}

export interface OnboardingStatus {
  brandProfileGenerated: boolean;
  brandPlanGenerated: boolean;
  pages: OnboardingStatusPage[];
}

// Regenerate Brand Description
export type RegenerateBrandDescriptionResponse = string;
