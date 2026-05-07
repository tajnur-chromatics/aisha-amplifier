import { api } from "@/services/api";
import type { ConnectTikTokRequest, ConnectTikTokResponse, DisconnectTikTokRequest } from "../types";

export const connectTikTokToBrand = async (request: ConnectTikTokRequest): Promise<ConnectTikTokResponse> => {
  const response = await api.post<ConnectTikTokResponse>("/tiktok/connect", request);
  return response.data;
};

export const disconnectTikTokFromAccount = async (request: DisconnectTikTokRequest): Promise<void> => {
  await api.post("/tiktok/disconnect", request);
};

export const disconnectTikTokFromBrand = async (request: DisconnectTikTokRequest): Promise<void> => {
  await api.post("/tiktok/brand-disconnect", request);
};
