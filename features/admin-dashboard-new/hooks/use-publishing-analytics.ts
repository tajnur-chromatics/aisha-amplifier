"use client";

import { useQuery } from "@tanstack/react-query";
import {
  PublishingAnalyticsParams,
  PublishingAnalyticsResponse,
} from "@/features/admin-dashboard-new/types/publishing-analytics.types";
import { api } from "@/services/api";

export const usePublishingAnalytics = (params?: PublishingAnalyticsParams) => {
  const query = useQuery<PublishingAnalyticsResponse>({
    queryKey: ["publishingAnalytics", params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();

      if (params?.startDate) {
        searchParams.append("StartDate", params.startDate);
      }
      if (params?.endDate) {
        searchParams.append("EndDate", params.endDate);
      }
      if (params?.platform) {
        searchParams.append("Platform", params.platform);
      }
      if (params?.contentType) {
        searchParams.append("ContentType", params.contentType);
      }

      const queryString = searchParams.toString();
      const url = `/AdminDashboard/publishing-analytics${queryString ? `?${queryString}` : ""}`;

      const response = await api.get<PublishingAnalyticsResponse>(url);
      return response.data;
    },
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
