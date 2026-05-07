import { api } from "@/services/api";
import {
  ConnectedPagesResponse,
  ConnectionStatus,
  ConnectPageRequest,
  ConnectPageResponse,
  FacebookPagesResponse,
  UserSocialTokensResponse,
} from "../types";

/**
 * Fetch all connected Facebook accounts (user social tokens)
 */
export const getUserSocialTokens = async (): Promise<UserSocialTokensResponse> => {
  const response = await api.get<UserSocialTokensResponse>("/SocialMedia/GetUserSocialToken", {
    params: {
      isConnected: true,
    },
  });
  return response.data;
};

/**
 * Fetch Facebook pages available to the user
 */
export const getFacebookPages = async (userSocialTokenId: number): Promise<FacebookPagesResponse> => {
  const response = await api.get<FacebookPagesResponse>("/SocialMedia/pages", {
    params: { userSocialTokenId },
  });
  return response.data;
};

/**
 * Connect a specific Facebook page
 */
export const connectFacebookPage = async (request: ConnectPageRequest): Promise<ConnectPageResponse> => {
  const response = await api.post<ConnectPageResponse>("/SocialMedia/connect", request);
  return response.data;
};

/**
 * Connect a specific Facebook page
 */
export const connectInstagramDirectAccount = async (
  payload: Omit<ConnectPageRequest, "pageId">,
): Promise<ConnectPageResponse> => {
  const response = await api.post<ConnectPageResponse>("/InstagramDirect/instagram/connect", payload);
  return response.data;
};

/**
 * Get Facebook connection status for a specific account
 */
export const getConnectionStatus = async (userSocialTokenId: number): Promise<ConnectionStatus | null> => {
  try {
    const response = await api.get<ConnectionStatus>("/SocialMedia/connectionStatus", {
      params: {
        isConnected: true,
        userSocialTokenId,
      },
    });

    // If response is 204 or empty data, return null
    if (response.status === 204 || !response.data || typeof response.data !== "object") {
      return null;
    }

    return response.data;
  } catch (error: unknown) {
    throw error;
  }
};

/**
 * Get connected Facebook pages for a specific account
 */
export const getConnectedPages = async (userSocialTokenId: number): Promise<ConnectedPagesResponse> => {
  const response = await api.get<ConnectedPagesResponse>("/SocialMedia/GetConnectedPages", {
    params: { userSocialTokenId },
  });
  return response.data;
};
