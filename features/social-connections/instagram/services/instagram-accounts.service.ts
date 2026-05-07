import { api } from "@/services/api";
import type { UserSocialTokensResponse } from "@/features/social-connections/facebook/types";
import type {
  ConnectInstagramRequest,
  ConnectInstagramResponse,
  DisconnectInstagramRequest,
  InstagramDirectAccountsResponse,
} from "../types";

// For the connect page - shows all connected IG tokens via unified endpoint
export const getInstagramDirectAccounts = async (): Promise<InstagramDirectAccountsResponse> => {
  const response = await api.get<UserSocialTokensResponse>(
    "/SocialMedia/GetUserSocialToken",
    { params: { isConnected: true } }
  );
  return response.data.filter(
    (token) => token.loginMethod === "instagram"
  ) as InstagramDirectAccountsResponse;
};

// For brand settings - returns accounts connected to or available for a specific brand
export const getInstagramAccountsByBrand = async (
  brandId: number
): Promise<InstagramDirectAccountsResponse> => {
  const response = await api.get<InstagramDirectAccountsResponse>(
    "/InstagramDirect/instagram/accounts",
    { params: { brandId } }
  );
  return response.data;
};

// For global settings grouped view - all IG accounts with their brand associations
export const getAllInstagramAccounts = async (): Promise<InstagramDirectAccountsResponse> => {
  const response = await api.get<InstagramDirectAccountsResponse>(
    "/InstagramDirect/instagram/accounts"
  );
  return response.data;
};

export const connectInstagramToBrand = async (
  request: ConnectInstagramRequest
): Promise<ConnectInstagramResponse> => {
  const response = await api.post(
    "/InstagramDirect/instagram/connect",
    request
  );
  return response.data;
};

export const disconnectInstagramFromBrand = async (
  request: DisconnectInstagramRequest
): Promise<void> => {
  await api.post("/InstagramDirect/instagram/disconnect", request);
};
