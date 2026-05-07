import { api } from "@/services/api";
import {
  TikTokAuthResponse,
  TikTokCallbackRequest,
  TikTokCallbackResponse,
  TikTokConnectionStatus,
} from "../types";

/**
 * Initiate TikTok OAuth flow
 */
export const getTikTokAuthUrl = async (): Promise<TikTokAuthResponse> => {
  const response = await api.get<TikTokAuthResponse>("/tiktok/auth/initiate");
  return response.data;
};

/**
 * Complete TikTok OAuth flow with callback data
 */
export const completeTikTokAuth = async (
  callbackData: TikTokCallbackRequest
): Promise<TikTokCallbackResponse> => {
  const response = await api.post<TikTokCallbackResponse>(
    "/tiktok/auth/callback",
    callbackData
  );
  return response.data;
};

/**
 * Get TikTok connection status
 */
export const getTikTokConnectionStatus =
  async (): Promise<TikTokConnectionStatus> => {
    try {
      const response = await api.get<TikTokConnectionStatus>(
        "/tiktok/connection/status"
      );

      // If response is 204 or empty data, return disconnected status
      if (
        response.status === 204 ||
        !response.data ||
        typeof response.data !== "object"
      ) {
        return { isConnected: false };
      }

      return response.data;
    } catch {
      // If error (like 404), return disconnected status
      return { isConnected: false };
    }
  };

/**
 * Disconnect TikTok account
 */
export const disconnectTikTok = async (): Promise<void> => {
  await api.delete("/tiktok/disconnect");
};
