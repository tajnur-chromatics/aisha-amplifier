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
  facePhotoUrl?: string;
}

export interface CreateUserPostPreferenceRequest {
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
  facePhotoUrl?: string;
}

export interface UpdateUserPostPreferenceRequest extends CreateUserPostPreferenceRequest {
  userPostPreferenceId: number;
}

export interface UserPostPreferenceResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

export type UserPostPreferencesResponse = UserPostPreference[];

export interface PreferencesFormData {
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
  facePhotoUrl?: string;

  customMainContentLabel?: string;
}