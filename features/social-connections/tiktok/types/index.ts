export interface TikTokAuthResponse {
  authUrl: string;
  state: string;
}

export interface TikTokCallbackRequest {
  Code: string;
  State: string;
}

export interface TikTokCallbackResponse {
  message: string;
  displayName: string;
  avatarUrl: string;
  connectedAt: string;
}

export interface TikTokCallbackError {
  IsSuccess: false;
  Message: string;
}

/**
 * TikTok connection status returned by `/tiktok/connection/status`.
 *
 * The backend returns two sets of identity fields:
 *
 * - **TikTok-native fields** (`openId`, `displayName`, `avatarUrl`) - values
 *   sourced directly from the TikTok API. `openId` is TikTok's unique user
 *   identifier scoped to the app.
 *
 * - **Normalized platform fields** (`platformUserId`, `platformUserName`,
 *   `platformUserLink`) - the same values mapped to the naming convention used
 *   by `UserSocialToken` for Facebook/Instagram, so that cross-platform code
 *   can reference a single set of field names.
 *
 * In practice: `openId` === `platformUserId` and `displayName` ===
 * `platformUserName`. Prefer the `platform*` fields for cross-platform UI
 * code. Use the TikTok-native fields only when TikTok-specific semantics
 * matter (e.g., passing `openId` back to the TikTok API).
 */
export interface TikTokConnectionStatus {
  isConnected: boolean;
  userTikTokTokenId?: number;

  /** TikTok app-scoped user ID. Equivalent to `platformUserId`. */
  openId?: string;
  /** TikTok display name. Equivalent to `platformUserName`. */
  displayName?: string;
  /** TikTok profile avatar URL. No normalized equivalent exists. */
  avatarUrl?: string;

  /** Normalized user ID (matches `UserSocialToken.platformUserId`). Same value as `openId`. */
  platformUserId?: string;
  /** Normalized profile link (matches `UserSocialToken.platformUserLink`). */
  platformUserLink?: string;
  /** Normalized username (matches `UserSocialToken.platformUserName`). Same value as `displayName`. */
  platformUserName?: string;
  /** Normalized profile picture URL (matches `UserSocialToken.platformProfilePicUrl`). */
  platformProfilePicUrl?: string;

  // Token expiry fields
  accessTokenExpiresAtUtc?: string;
  refreshTokenExpiresAtUtc?: string;
  /** Single expiry field returned by some API responses (equivalent to accessTokenExpiresAtUtc). */
  expiresAtUtc?: string;
  grantedScopes?: string[];
  connectedAtUtc?: string;
  lastRefreshedAtUtc?: string | null;
  isTokenExpiring?: boolean;
  isRefreshTokenExpiring?: boolean;

  /** OAuth permissions/scopes granted by the user. */
  permissions?: string[];
  createdAt?: string;
  updatedAt?: string | null;
  loginMethod?: string;
  userSocialTokenId?: number;
  appUserId?: number;
}

export interface TikTokAuthMessage {
  type: "TIKTOK_AUTH_SUCCESS" | "TIKTOK_AUTH_ERROR";
  data?: TikTokCallbackResponse;
  error?: string;
}

export interface ConnectTikTokRequest {
  userSocialTokenId: number;
  brandId: number;
}

export interface ConnectTikTokResponse {
  message: string;
  // Optional fields returned by the backend.
  tiktokUserId?: string;
  tiktokUsername?: string;
}

export interface DisconnectTikTokRequest {
  userSocialTokenId: number;
  brandId: number;
}
