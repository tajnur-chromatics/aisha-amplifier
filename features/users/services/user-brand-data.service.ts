import { api } from "@/services/api";
import type {
  AnalyzeUserBrandDataRequest,
  AnalyzeUserBrandDataResponse,
  PageTokenSettingsRequest,
  PageTokenSettingsResponse,
} from "../types/user-brand-data.types";

export const analyzeUserBrandData = async (request: AnalyzeUserBrandDataRequest) => {
  const response = await api.post<AnalyzeUserBrandDataResponse>("/AdminUser/analyze-user-brand-data", request);
  return response;
};

export const updatePageTokenSettings = async (request: PageTokenSettingsRequest) => {
  const response = await api.put<PageTokenSettingsResponse>("/AdminUser/page-token-settings", request);
  return response;
};
