"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ActiveUserChartDataResponse,
  ContentInsightsResponse,
  ContentQualityResponse,
  ContentSummaryResponse,
  ConversationIntelligenceResponse,
  ConversationMonthlyResponse,
  ConversationSummaryResponse,
  ConversationTimingResponse,
  DashboardDataResponse,
  ErrorTroubleshootingResponse,
  PublishingStatsResponse,
  SupportSummaryResponse,
  SystemHealthResponse,
  UsageAnalyticsResponse,
  UserEngagementResponse,
} from "@/features/admin-dashboard-new/types/admin-dashboard-types";
import { api } from "@/services/api";

// Dashboard Data Hook (Summary Overview)
export const useDashboardData = (days: number = 30) => {
  const query = useQuery<DashboardDataResponse>({
    queryKey: ["dashboardData", days],
    queryFn: async () => {
      const response = await api.get<DashboardDataResponse>(`/AdminDashboard/dashboard-data?days=${days}`);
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

// Active User Chart Data Hook
export const useActiveUserChartData = (days: number = 30) => {
  const query = useQuery<ActiveUserChartDataResponse>({
    queryKey: ["activeUserChartData", days],
    queryFn: async () => {
      const response = await api.get<ActiveUserChartDataResponse>(
        `/AdminDashboard/active-user-chart-data?days=${days}`,
      );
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

// Content Summary Hook
export const useContentSummary = (days: number = 30) => {
  const query = useQuery<ContentSummaryResponse>({
    queryKey: ["contentSummary", days],
    queryFn: async () => {
      const response = await api.get<ContentSummaryResponse>(`/AdminDashboard/content-summary?days=${days}`);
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

// Conversation Summary Hook
export const useConversationSummary = (days: number = 30) => {
  const query = useQuery<ConversationSummaryResponse>({
    queryKey: ["conversationSummary", days],
    queryFn: async () => {
      const response = await api.get<ConversationSummaryResponse>(`/AdminDashboard/conversation-summary?days=${days}`);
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

// Conversation Timing Hook
export const useConversationTiming = () => {
  const query = useQuery<ConversationTimingResponse>({
    queryKey: ["conversationTiming"],
    queryFn: async () => {
      const response = await api.get<ConversationTimingResponse>(`/AdminDashboard/conversation-timing`);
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

// Conversation Monthly Hook
export const useConversationMonthly = (year: number, month: number) => {
  const query = useQuery<ConversationMonthlyResponse>({
    queryKey: ["conversationMonthly", year, month],
    queryFn: async () => {
      const response = await api.get<ConversationMonthlyResponse>(
        `/AdminDashboard/conversation-monthly?year=${year}&month=${month}`,
      );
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

// Support Summary Hook
export const useSupportSummary = () => {
  const query = useQuery<SupportSummaryResponse>({
    queryKey: ["supportSummary"],
    queryFn: async () => {
      const response = await api.get<SupportSummaryResponse>(`/AdminDashboard/support-summary`);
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

// System Health Hook
export const useSystemHealth = (days: number = 30) => {
  const query = useQuery<SystemHealthResponse>({
    queryKey: ["systemHealth", days],
    queryFn: async () => {
      const response = await api.get<SystemHealthResponse>(`/AdminDashboard/system-health?days=${days}`);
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

// Usage Analytics Hook
export const useUsageAnalytics = (days: number = 30) => {
  const query = useQuery<UsageAnalyticsResponse>({
    queryKey: ["usageAnalytics", days],
    queryFn: async () => {
      const response = await api.get<UsageAnalyticsResponse>(`/AdminDashboard/usage-analytics?days=${days}`);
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

// Content Insights Hook
export const useContentInsights = (days: number = 30) => {
  const query = useQuery<ContentInsightsResponse>({
    queryKey: ["contentInsights", days],
    queryFn: async () => {
      const response = await api.get<ContentInsightsResponse>(`/AdminDashboard/content-insights?days=${days}`);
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

// Conversation Intelligence Hook
export const useConversationIntelligence = (days: number = 30) => {
  const query = useQuery<ConversationIntelligenceResponse>({
    queryKey: ["conversationIntelligence", days],
    queryFn: async () => {
      const response = await api.get<ConversationIntelligenceResponse>(
        `/AdminDashboard/conversation-intelligence?days=${days}`,
      );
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

// Content Quality Hook
export const useContentQuality = (days: number = 30) => {
  const query = useQuery<ContentQualityResponse>({
    queryKey: ["contentQuality", days],
    queryFn: async () => {
      const response = await api.get<ContentQualityResponse>(`/AdminDashboard/content-quality?days=${days}`);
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

// Publishing Stats Hook
export const usePublishingStats = (days: number = 30) => {
  const query = useQuery<PublishingStatsResponse>({
    queryKey: ["publishingStats", days],
    queryFn: async () => {
      const response = await api.get<PublishingStatsResponse>(`/AdminDashboard/publishing-stats?days=${days}`);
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

// User Engagement Hook
export const useUserEngagement = (days: number = 30) => {
  const query = useQuery<UserEngagementResponse>({
    queryKey: ["userEngagement", days],
    queryFn: async () => {
      const response = await api.get<UserEngagementResponse>(`/AdminDashboard/user-engagement?days=${days}`);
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

// Error Troubleshooting Hook
export const useErrorTroubleshooting = (hours: number = 24) => {
  const query = useQuery<ErrorTroubleshootingResponse>({
    queryKey: ["errorTroubleshooting", hours],
    queryFn: async () => {
      const response = await api.get<ErrorTroubleshootingResponse>(
        `/AdminDashboard/error-troubleshooting?hours=${hours}`,
      );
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

// Combined Hook (for convenience)
export const useAdminDashboardAll = (days: number = 30) => {
  const systemHealth = useSystemHealth(days);
  const usageAnalytics = useUsageAnalytics(days);
  const contentInsights = useContentInsights(days);
  const conversationIntelligence = useConversationIntelligence(days);
  const contentQuality = useContentQuality(days);
  const publishingStats = usePublishingStats(days);

  return {
    systemHealth,
    usageAnalytics,
    contentInsights,
    conversationIntelligence,
    contentQuality,
    publishingStats,
    isLoading:
      systemHealth.isLoading ||
      usageAnalytics.isLoading ||
      contentInsights.isLoading ||
      conversationIntelligence.isLoading ||
      contentQuality.isLoading ||
      publishingStats.isLoading,
    refetchAll: () => {
      systemHealth.refetch();
      usageAnalytics.refetch();
      contentInsights.refetch();
      conversationIntelligence.refetch();
      contentQuality.refetch();
      publishingStats.refetch();
    },
  };
};
