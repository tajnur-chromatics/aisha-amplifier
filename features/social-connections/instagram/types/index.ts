export interface InstagramAuthResponse {
  authUrl: string;
  state: string;
}

export interface InstagramCallbackRequest {
  code: string;
  state: string;
}

export interface InstagramCallbackResponse {
  isSuccess: boolean;
  message: string;
}

export interface InstagramDirectAccount {
  appUserId: number;
  userSocialTokenId: number;
  isConnected: boolean;
  platformUserId: string;
  platformUserName: string;
  platformUserLink: string | null;
  platformProfilePicUrl?: string;
  expiresAtUtc: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
  loginMethod: "instagram";
  brandId: number | null;
}

export type InstagramDirectAccountsResponse = InstagramDirectAccount[];

export interface ConnectInstagramRequest {
  userSocialTokenId: number;
  brandId: number;
}

export interface ConnectInstagramResponse {
  message: string;
  igUserId: string;
  igUsername: string;
}

export interface DisconnectInstagramRequest {
  userSocialTokenId: number;
  brandId: number;
}
