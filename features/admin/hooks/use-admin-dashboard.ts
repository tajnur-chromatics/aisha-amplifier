"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";

export interface AdminDashboardSummary {
  totalUsers: number;
  totalPostGeneratedBytheSystem: number;
  totalPostPublished: number;
  totalFacebookPageConnected: number;
  totalInstagramAccountConnected: number;
  totalTikTokAccountConnected: number;
}

export const useAdminDashboard = () => {
  const query = useQuery<AdminDashboardSummary>({
    queryKey: ["adminDashboard"],
    queryFn: async () => {
      const response = await api.get<AdminDashboardSummary>("/AdminDashboard/GetAdminDashboardSummary");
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
