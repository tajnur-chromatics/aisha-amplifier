export interface FacebookAuthResponse {
  authUrl: string;
  state: string;
}

export interface FacebookCallbackRequest {
  code: string;
  state: string;
}

export interface FacebookCallbackResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

/**
 * Represents a connected Facebook account (user social token)
 */
export interface UserSocialToken {
  userSocialTokenId: number;
  appUserId: number;
  platformUserName: string;
  platformUserLink: string | null;
  platformUserId: string;
  platformProfilePicUrl?: string;
  expiresAtUtc: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
  isConnected: boolean;
  loginMethod: "facebook" | "meta" | "instagram" | "tiktok";
}

export type UserSocialTokensResponse = UserSocialToken[];

export interface InstagramBusinessAccount {
  id: string;
  username: string;
  profile_picture_url?: string;
}

export interface FacebookPage {
  id: string;
  name: string;
  username: string;
  access_token: string;
  login_method: string;
  picture?: {
    data: {
      height: number;
      width: number;
      is_silhouette: boolean;
      url: string;
    };
  };
  instagram_business_account?: InstagramBusinessAccount;
}

export type FacebookPagesResponse = FacebookPage[];

export interface ConnectPageRequest {
  pageId: string;
  userSocialTokenId: number;
  brandId?: number;
}

export interface ConnectPageResponse {
  message: string;
  pageId: string;
  pageName: string;
  igUserId?: string;
  igUsername?: string;
}

export interface ConnectionStatus {
  userSocialTokenId: number;
  platformUserId: string;
  expiresAtUtc: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ConnectedPage {
  pageId: string;
  pageName: string;
  pageProfilePicUrl?: string;
  userPageTokenId: number;
  userSocialTokenId: number;
  instagramUserId?: string;
  instagramUsername?: string;
  instagramProfilePicUrl?: string;
  connectedAtUtc: string;
  isActive: boolean;
  isConnected: boolean;
  isAutoGenerationEnabled?: boolean;
  isAutoPublishEnabled?: boolean;
  isAutoReplyPublishForComment?: boolean;
  totalFacebookPostCollected?: number;
  totalFacebookPostTrained?: number;
  totalInstagramPostCollected?: number;
  totalInstagramPostTrained?: number;
  totalTiktokPostCollected?: number;
  totalTiktokPostTrained?: number;
  brandId: number | null;
  loginMethod: "facebook" | "meta" | "instagram" | "tiktok";
}

export type ConnectedPagesResponse = ConnectedPage[];

// Utility functions to find connected pages
export const findActivePage = (pages: ConnectedPagesResponse | undefined): ConnectedPage | undefined => {
  return pages?.find((page) => page.isActive);
};

export const findPageByTokenId = (
  pages: ConnectedPagesResponse | undefined,
  userPageTokenId: number,
): ConnectedPage | undefined => {
  return pages?.find((page) => page.userPageTokenId === userPageTokenId);
};

export const findInstagramPage = (pages: ConnectedPagesResponse | undefined): ConnectedPage | undefined => {
  return pages?.find((page) => page.instagramUsername);
};

export const findFacebookPage = (pages: ConnectedPagesResponse | undefined): ConnectedPage | undefined => {
  return pages?.find((page) => page.pageId && page.loginMethod !== "instagram");
};

/**
 * Maps an Instagram Direct account to the ConnectedPage shape
 * so it can be used uniformly across page selectors and publishing dialogs.
 */
export const mapInstagramDirectToConnectedPage = (account: {
  userSocialTokenId: number;
  isConnected: boolean;
  platformUserId: string;
  platformUserName: string;
  platformProfilePicUrl?: string;
  expiresAtUtc: string;
  createdAt: string;
  updatedAt: string;
  brandId?: number | null;
  loginMethod: "instagram";
}): ConnectedPage => ({
  pageId: `ig-direct-${account.platformUserId}`,
  pageName: `@${account.platformUserName}`,
  instagramProfilePicUrl: account.platformProfilePicUrl,
  userPageTokenId: -account.userSocialTokenId,
  userSocialTokenId: account.userSocialTokenId,
  instagramUserId: account.platformUserId,
  instagramUsername: account.platformUserName,
  connectedAtUtc: account.createdAt,
  isActive: account.isConnected,
  isConnected: account.isConnected,
  brandId: account.brandId ?? null,
  loginMethod: "instagram",
});
