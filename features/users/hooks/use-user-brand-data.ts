import { useMutation, useQueryClient } from "@tanstack/react-query";
import { analyzeUserBrandData, updatePageTokenSettings } from "../services/user-brand-data.service";
import type {
  AnalyzeUserBrandDataRequest,
  AnalyzeUserBrandDataResponse,
  PageTokenSettingsRequest,
  PageTokenSettingsResponse,
} from "../types/user-brand-data.types";

export const useAnalyzeUserBrandData = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: AnalyzeUserBrandDataRequest): Promise<AnalyzeUserBrandDataResponse> => {
      const response = await analyzeUserBrandData(request);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate related queries if needed
      queryClient.invalidateQueries({ queryKey: ["user-page-tokens"] });
    },
  });
};

export const useUpdatePageTokenSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: PageTokenSettingsRequest): Promise<PageTokenSettingsResponse> => {
      const response = await updatePageTokenSettings(request);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate related queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ["user-page-tokens"] });
    },
  });
};
