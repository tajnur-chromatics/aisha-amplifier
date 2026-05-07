"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";

interface PageTokenStatusResponse {
  isConnected: boolean;
  isAutoGenerationEnabled: boolean;
  isAutoReplyPublishForComment: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export const usePageTokenStatus = (pageId?: string) => {
  return useQuery({
    queryKey: ["page-token-status", pageId],
    queryFn: async () => {
      if (!pageId) {
        throw new Error("Page ID is required");
      }
      
      const response = await api.get<PageTokenStatusResponse>(
        `/SocialMedia/GetUserWisePageTokenStatus`,
        {
          params: { PageId: pageId }
        }
      );
      return response.data;
    },
    enabled: !!pageId,
  });
};