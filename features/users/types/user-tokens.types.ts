export interface UserPageToken {
  userPageTokenId: number;
  provider: string;
  pageId: string;
  pageName: string;
  instagramUserId: string;
  instagramUsername: string;
  scopesGrantedCsv: string;
  isActive: boolean;
  isConnected: boolean;
  isAutoGenerationEnabled: boolean;
  isAutoReplyPublishForComment: boolean;
  userSocialTokenId: number;
  brandId: number;
  brandName: string;
  canCreateVideo: boolean;
  loginMethod: string;
  isAutoPublishEnabled: boolean;
  instagramProfilePicUrl: string;
  pageProfilePicUrl: string;
}

export interface UserSocialToken {
  userSocialTokenId: number;
  platformUserId: string;
  platformUserName: string;
  platformUserLink: string;
  accessTokenExpiresAtUtc: string;
  grantedScopesCsv: string;
  lastValidatedUtc: string;
  isConnected: boolean;
  loginMethod: string;
  refreshTokenExpiresAtUtc: string;
  lastRefreshedAtUtc: string;
  platformProfilePicUrl: string;
  pageCount: number;
}

export interface PageTokensParams {
  userId: number;
  userSocialTokenId?: number;
}

export interface SocialTokensParams {
  userId: number;
}
