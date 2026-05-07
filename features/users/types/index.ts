// User from list endpoint /api/AdminUser?PageNumber=X&PageSize=Y
export interface UserListItem {
  userId: number;
  name: string;
  email: string;
  country: string;
  accountApproved: boolean;
  lastActive: string;
  createdAt: string;
  generatedContentCount: number;
  publishedContentCount: number;
  conversationCount: number;
  facebookConnected: boolean;
  instagramConnected: boolean;
  tikTokConnected: boolean;
  lockoutEnd: string | null;
  onboardingStep: number | null;
}

// Conversation from user detail endpoint
export interface UserConversation {
  id: number;
  title: string;
  messageCount: number;
  totalGenerationsTriggered: number;
  successfulGenerations: number;
  failedGenerations: number;
  isContentPublished: boolean;
  createdAt: string | null;
  lastActivityAt: string;
}

// Social media token from user detail endpoint
export interface SocialMediaToken {
  id: number;
  platformUserId: string;
  expiresAt: string;
  permissions: string;
  createdAt: string;
}

// User post preference
export interface UserPostPreference {
  userPostPreferenceId: number;
  userId: number;
  userPageTokenId: number;
  mainContentType: string;
  postSubContentType: string[];
  postTypes: string[];
  preferredPlatforms: string[];
  postLanguage: string;
  maxDailyPosts: number;
  requireHumanReview: boolean;
  useEmojis: boolean;
  useHashtags: boolean;
  isActive: boolean;
  facePhotoUrl: string;
}

// Connected page from user detail endpoint
export interface ConnectedPage {
  userPageTokenId: number;
  userPostPreferences: UserPostPreference[];
  pageId: string;
  pageName: string;
  pageProfilePicUrl?: string;
  instagramUserId: string;
  instagramUsername: string;
  instagramProfilePicUrl?: string;
  connectedAtUtc: string;
  isActive: boolean;
  loginMethod: "facebook" | "meta" | "instagram" | "tiktok";
}

// Full user detail from /api/AdminUser/{id}
export interface UserDetail {
  userId: number;
  name: string;
  email: string | null;
  country: string;
  accountApproved: boolean;
  lastActive: string;
  createdAt: string;
  dob: string;
  gender: string;
  userUniqueId: string;
  generatedContentCount: number | null;
  publishedContentCount: number | null;
  totalConversationCount: number;
  completedConversationCount: number;
  abandonedConversationCount: number;
  facebookConnected: boolean;
  instagramConnected: boolean;
  tikTokConnected: boolean;
  generatedContents: unknown[] | null;
  publishedContents: unknown[] | null;
  conversations: UserConversation[];
  socialMediaTokens: SocialMediaToken[];
  connectedPages: ConnectedPage[] | null;
  lockoutEnd: string | null;
  onboardingStep: number | null;
}

// Legacy User interface for backward compatibility (maps to UserDetail)
export type User = UserDetail;
export interface PaginationMetadata {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface UsersListResponse {
  users: User[];
  pagination: PaginationMetadata;
}

export enum PostStatus {
  Draft = 0,
  Scheduled = 1,
  Published = 2,
  Failed = 3,
  Cancelled = 4,
}

export interface AiGeneratedPost {
  aiGeneratedPostId: number;
  requestId: string;
  userPostPreferenceId: number;
  content: string;
  mediaUrlsJson: string;
  platform: string;
  generatedOnUtc: string;
  publishAtUtc: string;
  publishedOnUtc: string;
  userPageTokenId: number;
  plublishedPostUinqueId: string;
  plublishedPostLink: string | null;
  status: number;
  sentimentAnalysisJson?: string;
}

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

// Filter parameters for admin users list
export interface AdminUsersFilters {
  Email?: string;
  Name?: string;
  Country?: string;
  Status?: string; // "All", "true", "false"
  LoginMethods?: string[];
  IsLockedOut?: string; // "All", "true", "false"
  PageNumber: number;
  PageSize: number;
}

// Response type for trigger post top-up
export interface TriggerPostTopUpResponse {
  id: number;
  data: unknown | null;
  isSuccess: boolean;
  message: string;
}

// Response type for unlock user
export interface UnlockUserResponse {
  id: number;
  data: string;
  isSuccess: boolean;
  message: string;
}

export type { AdminUserBrand, AdminUserPagePreference } from "./admin-user-page-preference.types";
export type { UserAiPersonaProfile } from "./ai-persona-profile.types";
export type {
  AishaAIContent,
  AishaAIContentsPagination,
  AishaAIContentsParams,
} from "./aisha-ai-contents.types";
export {
  AishaContentType,
  AishaContentTypeLabel,
  AishaSchedulerStatus,
  AishaSchedulerStatusLabel,
  TriggeredFrom,
  TriggeredFromLabel,
} from "./aisha-ai-contents.types";
export type {
  ErroredAdvancedContentRequest,
  ErroredAdvancedContentRequestsPagination,
  ErroredAdvancedContentRequestsParams,
} from "./errored-advanced-content.types";
export type {
  AnalyzeUserBrandDataRequest,
  AnalyzeUserBrandDataResponse,
  PageTokenSettingsRequest,
  PageTokenSettingsResponse,
} from "./user-brand-data.types";
export type { PageTokensParams, SocialTokensParams, UserPageToken, UserSocialToken } from "./user-tokens.types";
