import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { AutomationStatusResponse } from "../types";

interface UseAutomationStatusOptions {
  brandId?: number;
  userPageTokenId?: number;
  enabled?: boolean;
}

export function useAutomationStatus(options?: UseAutomationStatusOptions) {
  const brandId = options?.brandId;
  const userPageTokenId = options?.userPageTokenId;
  const enabled = options?.enabled ?? true;

  return useQuery<AutomationStatusResponse>({
    queryKey: ["automationStatus", { brandId, userPageTokenId }],
    queryFn: async () => {
      const params: Record<string, number> = {};
      if (brandId) params.BrandId = brandId;
      if (userPageTokenId) params.UserPageTokenId = userPageTokenId;

      const response = await api.get<AutomationStatusResponse>("/SocialMedia/AutomationStatusCheck", { params });
      return response.data;
    },
    enabled,
  });
}
