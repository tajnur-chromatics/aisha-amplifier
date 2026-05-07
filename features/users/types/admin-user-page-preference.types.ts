// User Page Preference types for admin user details

export interface AdminUserPagePreference {
  pagePreferenceId: number;
  language: string;
  mainContent: string;
  subContents: string;
  postTypes: string;
  targetAudience: string;
  referenceImageUrls: string | null;
  referenceImagePreference: number;
  referenceImageUsageNote: string | null;
  strictlyFollowReferenceImages: boolean;
  maxDailyPosts: number;
  userId: number;
  userPageTokenId: number;
  pageName: string;
  createdAt: string;
}

// Brand types for admin user details
export interface AdminUserBrand {
  brandId: number;
  name: string;
  categories: string;
  description: string;
  logoUrl: string | null;
  websites: string;
  brandProfile: string;
  targetAudience: string;
  brandVoice: string;
  creativityRange: number;
  riskSensitivity: number;
  sensitiveTopics: string;
  forbiddenTopics: string;
  detectOffensiveLanguage: boolean;
  detectViolence: boolean;
  detectHateSpeech: boolean;
  detectMisinformation: boolean;
  detectPoliticalBias: boolean;
  detectSensitivePersonalInfo: boolean;
  isActive: boolean;
  maxDailyPosts: number;
  autonomyType: number;
  commentReplyPreference: number;
  userId: number;
  createdAt: string;
}
