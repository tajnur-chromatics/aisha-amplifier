"use client";

import React, { useState, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import {
  useDashboardData,
  useActiveUserChartData,
  useContentSummary,
  useSystemHealth,
  usePublishingStats,
} from "@/features/admin-dashboard-new/hooks/use-admin-new-endpoints";
import { useAuth } from "@/context/auth/auth-context";
import { useTheme } from "next-themes";
import {
  AdminDashboardOverviewPresentation,
  AdminDashboardOverviewPresentationProps,
} from "@/features/admin-dashboard-new/components/layers/dashboard-overview-presentation";
import { usePublishingAnalytics } from "../../hooks/use-publishing-analytics";

export function AdminDashboardOverviewContainer() {
  const [selectedDays, setSelectedDays] = useState<number>(30);
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  // Calculate date range for publishing analytics
  const dateRange = useMemo(() => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - selectedDays);
    return {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    };
  }, [selectedDays]);

  // Data fetching hooks
  const {
    data: systemHealthData,
    isLoading: isSystemHealthLoading,
    refetch: systemHealthRefetch,
  } = useSystemHealth(selectedDays);

  const {
    data: dashboardData,
    isLoading: isDashboardDataLoading,
    error: dashboardError,
    refetch: dashboardDataRefetch,
  } = useDashboardData(selectedDays);

  const {
    data: contentSummary,
    isLoading: isContentSummaryLoading,
    refetch: contentSummaryRefetch,
  } = useContentSummary(selectedDays);

  const {
    data: activeUserChartData,
    isLoading: isActiveUserChartLoading,
    refetch: activeUserChartRefetch,
  } = useActiveUserChartData(selectedDays);

  const {
    data: publishingStats,
    isLoading: isPublishingStatsLoading,
    refetch: publishingStatsRefetch,
  } = usePublishingStats(selectedDays);

  const {
    data: publishingAnalytics,
    isLoading: isPublishingAnalyticsLoading,
    refetch: publishingAnalyticsRefetch,
  } = usePublishingAnalytics({
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
  });

  // Combined loading state
  const isLoading =
    isSystemHealthLoading ||
    isDashboardDataLoading ||
    isContentSummaryLoading ||
    isActiveUserChartLoading ||
    isPublishingStatsLoading ||
    isPublishingAnalyticsLoading;

  // Combined refetch function
  const handleRefresh = () => {
    systemHealthRefetch();
    dashboardDataRefetch();
    contentSummaryRefetch();
    activeUserChartRefetch();
    publishingStatsRefetch();
    publishingAnalyticsRefetch();
  };

  // User Activity Metrics
  const userActivityMetrics = useMemo(() => {
    const totalUsers = dashboardData?.users.total ?? 0;
    const activeUsers = dashboardData?.users.active ?? 0;
    const activeUsersPercent =
      totalUsers > 0 ? ((activeUsers / totalUsers) * 100).toFixed(1) : 0;

    return {
      totalUsers,
      activeUsers,
      activeUsersPercent,
      totalConversations: dashboardData?.conversations.total ?? 0,
    };
  }, [dashboardData]);

  // System Health Metrics
  const systemHealthMetrics = useMemo(() => {
    const totalSeconds = systemHealthData?.uptimeSeconds || 0;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    return {
      apiStatus: systemHealthData?.apiStatus ?? "Unknown",
      apiHealthy: systemHealthData?.apiHealthy ?? false,
      uptimeHours: hours,
      uptimeMinutes: minutes,
    };
  }, [systemHealthData]);

  // System Alert
  const systemAlert = useMemo(() => {
    const failureRate =
      systemHealthData?.failedGenerationsRatePercentLast30d ?? 0;
    const threshold = 5;
    const totalGenerated = contentSummary?.generated.total ?? 0;
    const failedPosts = Math.floor((failureRate / 100) * totalGenerated);
    const formattedFailedPosts = failedPosts.toLocaleString();
    const isHighFailureRate = failureRate > threshold;

    return {
      show: isHighFailureRate,
      failureRate,
      threshold,
      formattedFailedPosts,
      selectedDays,
    };
  }, [systemHealthData, contentSummary, selectedDays]);

  // Connected Accounts Data
  const connectedAccountsData = useMemo(
    () => ({
      facebookPages: dashboardData?.connectedAccounts.facebook ?? 0,
      instagramAccounts: dashboardData?.connectedAccounts.instagram ?? 0,
      tiktokAccounts: dashboardData?.connectedAccounts.tiktok ?? 0,
    }),
    [dashboardData]
  );

  // Collected Posts Data
  const collectedPostsData = useMemo(
    () => ({
      facebook: dashboardData?.collectedPosts.facebook ?? 0,
      instagram: dashboardData?.collectedPosts.instagram ?? 0,
    }),
    [dashboardData]
  );

  // Content Generated Data - using publishingAnalytics
  const contentGeneratedData = useMemo(() => {
    const generation = publishingAnalytics?.generation;

    const total = generation?.totalGenerated ?? contentSummary?.generated.total ?? 0;
    const images = generation?.generatedByType.imagesGenerated ?? 
      contentSummary?.type.generatedByType?.find((t) => t.name.toLowerCase() === "image")?.count ?? 0;
    const posts = generation?.generatedByType.postsGenerated ?? 
      contentSummary?.type.generatedByType?.find((t) => t.name.toLowerCase() === "post")?.count ?? 0;
    const reels = generation?.generatedByType.reelsGenerated ?? 
      contentSummary?.type.generatedByType?.find((t) => t.name.toLowerCase() === "reel")?.count ?? 0;

    return {
      total,
      images,
      posts,
      reels,
    };
  }, [contentSummary, publishingAnalytics]);

  // Content Published Data - Now using publishingAnalytics for platform breakdown
  const contentPublishedData = useMemo(() => {
    const publishing = publishingAnalytics?.publishing;
    const totalPublished =
      publishing?.totalPublished ?? contentSummary?.generated.published ?? 0;

    // Sum published by type from all platforms
    const imagesPublished =
      (publishing?.facebook.imagesPublished ?? 0) +
      (publishing?.instagram.imagesPublished ?? 0) +
      (publishing?.tikTok.imagesPublished ?? 0);

    const postsPublished =
      (publishing?.facebook.postsPublished ?? 0) +
      (publishing?.instagram.postsPublished ?? 0) +
      (publishing?.tikTok.postsPublished ?? 0);

    const reelsPublished =
      (publishing?.facebook.reelsPublished ?? 0) +
      (publishing?.instagram.reelsPublished ?? 0) +
      (publishing?.tikTok.reelsPublished ?? 0);

    // Use real data from publishing analytics API
    const hasPlatformData = !!publishing;

    return {
      total: totalPublished,
      byPlatform: {
        facebook: {
          total: publishing?.facebook.totalPublished ?? 0,
          images: publishing?.facebook.imagesPublished ?? 0,
          posts: publishing?.facebook.postsPublished ?? 0,
          reels: publishing?.facebook.reelsPublished ?? 0,
        },
        instagram: {
          total: publishing?.instagram.totalPublished ?? 0,
          images: publishing?.instagram.imagesPublished ?? 0,
          posts: publishing?.instagram.postsPublished ?? 0,
          reels: publishing?.instagram.reelsPublished ?? 0,
        },
        tiktok: {
          total: publishing?.tikTok.totalPublished ?? 0,
          images: publishing?.tikTok.imagesPublished ?? 0,
          posts: publishing?.tikTok.postsPublished ?? 0,
          reels: publishing?.tikTok.reelsPublished ?? 0,
        },
        isRealData: hasPlatformData,
      },
      byType: {
        images: imagesPublished,
        posts: postsPublished,
        reels: reelsPublished,
      },
    };
  }, [contentSummary, publishingAnalytics]);
  // Generation to Publish Rate
  const generationToPublishRate = useMemo(() => {
    const totalGenerated = contentGeneratedData.total;
    const totalPublished = contentPublishedData.total;

    return totalGenerated > 0 ? (totalPublished / totalGenerated) * 100 : 0;
  }, [contentGeneratedData.total, contentPublishedData.total]);

  // Scheduled Posts Count
  const scheduledPostsCount = useMemo(() => {
    const scheduledByPlatform = publishingStats?.scheduledPostsByPlatform ?? [];
    return scheduledByPlatform.reduce((sum, p) => sum + p.count, 0);
  }, [publishingStats]);

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-8 sm:h-9 w-48 sm:w-64 bg-card" />
          <Skeleton className="h-4 sm:h-5 w-64 sm:w-96 bg-card" />
        </div>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <Card key={i} className="bg-card">
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-32" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="space-y-2">
          <Skeleton className="h-6 w-40 bg-card" />
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="bg-card h-24" />
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-6 w-48 bg-card" />
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="bg-card h-24" />
            ))}
          </div>
        </div>
        <Card className="w-full h-80 bg-card" />
      </div>
    );
  }

  // Error state
  if (dashboardError) {
    return (
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            Failed to load dashboard data. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Prepare props for presentation component
  const presentationProps: AdminDashboardOverviewPresentationProps = {
    userName: user?.name ?? "Admin",
    isLoading: false,
    hasError: !!dashboardError,
    systemAlert,
    systemHealthMetrics,
    userActivityMetrics,
    connectedAccountsData,
    collectedPostsData,
    contentGeneratedData,
    contentPublishedData,
    generationToPublishRate,
    scheduledPostsCount,
    dailyActiveUsersData: activeUserChartData?.dailyActiveUsers ?? [],
    selectedDays,
    onDaysChange: setSelectedDays,
    onRefresh: handleRefresh,
    isDark,
  };

  return <AdminDashboardOverviewPresentation {...presentationProps} />;
}
