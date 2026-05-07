"use client";

import React, { useState, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import {
  useContentSummary,
  useConversationSummary,
  useConversationTiming,
  useConversationMonthly,
  usePublishingStats,
  useUsageAnalytics,
} from "@/features/admin-dashboard-new/hooks/use-admin-new-endpoints";
import { usePublishingAnalytics } from "@/features/admin-dashboard-new/hooks/use-publishing-analytics";
import { useTheme } from "next-themes";
import { AnalyticsPresentation } from "@/features/admin-dashboard-new/components/layers/analytics-presentation";

export function AnalyticsContainer() {
  const [selectedDays, setSelectedDays] = useState<number>(30);
  const [selectedPlatform, setSelectedPlatform] = useState<string>("All");
  const [selectedContentType, setSelectedContentType] = useState<string>("All");
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Get current year and month for monthly data
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  // State for daily conversation trends chart (month/year picker)
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);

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
    data: contentSummary,
    isLoading: isContentSummaryLoading,
    refetch: contentSummaryRefetch,
  } = useContentSummary(selectedDays);

  const {
    data: conversationSummary,
    isLoading: isConversationSummaryLoading,
    refetch: conversationSummaryRefetch,
  } = useConversationSummary(selectedDays);

  const {
    data: conversationTiming,
    isLoading: isConversationTimingLoading,
    refetch: conversationTimingRefetch,
  } = useConversationTiming();

  // For monthly breakdown chart (fixed to current month - not affected by filter)
  const {
    data: conversationMonthlyFixed,
    isLoading: isConversationMonthlyFixedLoading,
    refetch: conversationMonthlyFixedRefetch,
  } = useConversationMonthly(currentYear, currentMonth);

  // For daily trends chart (controlled by filter)
  const {
    data: conversationMonthlyFiltered,
    isLoading: isConversationMonthlyFilteredLoading,
  } = useConversationMonthly(selectedYear, selectedMonth);

  const {
    data: publishingStats,
    isLoading: isPublishingStatsLoading,
    refetch: publishingStatsRefetch,
  } = usePublishingStats(selectedDays);

  const {
    data: usageAnalytics,
    isLoading: isUsageAnalyticsLoading,
    refetch: usageAnalyticsRefetch,
  } = useUsageAnalytics(selectedDays);

  // Publishing Analytics with filters
  const {
    data: publishingAnalytics,
    isLoading: isPublishingAnalyticsLoading,
    refetch: publishingAnalyticsRefetch,
  } = usePublishingAnalytics({
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
    platform: selectedPlatform !== "All" ? selectedPlatform : undefined,
    contentType:
      selectedContentType !== "All" ? selectedContentType : undefined,
  });

  // Combined loading state (excludes filtered conversation monthly - it has its own isolated loading)
  const isLoading =
    isContentSummaryLoading ||
    isConversationSummaryLoading ||
    isConversationTimingLoading ||
    isConversationMonthlyFixedLoading ||
    isPublishingStatsLoading ||
    isUsageAnalyticsLoading ||
    isPublishingAnalyticsLoading;

  // Combined refetch function
  const handleRefresh = () => {
    contentSummaryRefetch();
    conversationSummaryRefetch();
    conversationTimingRefetch();
    conversationMonthlyFixedRefetch();
    publishingStatsRefetch();
    usageAnalyticsRefetch();
    publishingAnalyticsRefetch();
  };

  // Content Generation Metrics - using publishingAnalytics when available
  const contentGenerationMetrics = useMemo(() => {
    const generation = publishingAnalytics?.generation;

    // Use publishingAnalytics data if available, fallback to contentSummary
    const total =
      generation?.totalGenerated ?? contentSummary?.generated.total ?? 0;
    const published =
      generation?.generatedPublished ??
      contentSummary?.generated.published ??
      0;
    const notPublished = generation?.generatedNotPublished ?? total - published;

    // Get type breakdown - prefer publishingAnalytics
    const images =
      generation?.generatedByType.imagesGenerated ??
      contentSummary?.type.generatedByType?.find(
        (t) => t.name.toLowerCase() === "image"
      )?.count ??
      0;
    const posts =
      generation?.generatedByType.postsGenerated ??
      contentSummary?.type.generatedByType?.find(
        (t) => t.name.toLowerCase() === "post"
      )?.count ??
      0;
    const reels =
      generation?.generatedByType.reelsGenerated ??
      contentSummary?.type.generatedByType?.find(
        (t) => t.name.toLowerCase() === "reel"
      )?.count ??
      0;

    return {
      total,
      published,
      notPublished,
      images,
      posts,
      reels,
    };
  }, [publishingAnalytics, contentSummary]);

  // Publishing Metrics - using publishingAnalytics
  const publishingMetrics = useMemo(() => {
    const publishing = publishingAnalytics?.publishing;

    const totalPublished =
      publishing?.totalPublished ?? publishingStats?.publishedCount ?? 0;
    const successRate =
      publishing?.publishSuccessRate ??
      publishingStats?.publishingSuccessRatePercent ??
      0;
    const totalFailed = publishingStats?.failedCount ?? 0;
    const totalAttempts = totalPublished + totalFailed;

    // Platform breakdown from publishingAnalytics
    const facebook = publishing?.facebook.totalPublished ?? 0;
    const instagram = publishing?.instagram.totalPublished ?? 0;
    const tiktok = publishing?.tikTok.totalPublished ?? 0;

    // Type breakdown by platform (aggregated)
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

    return {
      totalPublished,
      totalFailed,
      totalAttempts,
      successRate,
      byPlatform: {
        facebook,
        instagram,
        tiktok,
      },
      byType: {
        images: imagesPublished,
        posts: postsPublished,
        reels: reelsPublished,
      },
      // Platform × Type detailed breakdown
      platformDetails: {
        facebook: {
          images: publishing?.facebook.imagesPublished ?? 0,
          posts: publishing?.facebook.postsPublished ?? 0,
          reels: publishing?.facebook.reelsPublished ?? 0,
        },
        instagram: {
          images: publishing?.instagram.imagesPublished ?? 0,
          posts: publishing?.instagram.postsPublished ?? 0,
          reels: publishing?.instagram.reelsPublished ?? 0,
        },
        tiktok: {
          images: publishing?.tikTok.imagesPublished ?? 0,
          posts: publishing?.tikTok.postsPublished ?? 0,
          reels: publishing?.tikTok.reelsPublished ?? 0,
        },
      },
    };
  }, [publishingAnalytics, publishingStats]);

  // Scheduler Metrics - now using real data from publishingAnalytics
  const schedulerMetrics = useMemo(() => {
    const scheduler = publishingAnalytics?.scheduler;

    return {
      totalScheduled: scheduler?.scheduledPublishesCreated ?? 0,
      executedSuccessfully: scheduler?.scheduledExecutedSuccessfully ?? 0,
      failed: scheduler?.scheduledFailedOrMissed ?? 0,
      instantPublish: scheduler?.publishNowCount ?? 0,
      successRate: scheduler?.schedulerSuccessRate?.toFixed(1) ?? "0",
      isRealData: !!scheduler,
    };
  }, [publishingAnalytics]);

  // Publishing Errors - now using real data from publishingAnalytics
  const publishingErrors = useMemo(() => {
    const errors = publishingAnalytics?.errors;

    return {
      total:
        errors?.totalPublishingErrors ??
        publishingStats?.totalErrorEntries ??
        0,
      byPlatform: {
        facebook: errors?.errorByPlatform.facebookErrors ?? 0,
        instagram: errors?.errorByPlatform.instagramErrors ?? 0,
        tiktok: errors?.errorByPlatform.tikTokErrors ?? 0,
      },
      byReason: {
        tokenExpired: errors?.errorByReason.tokenExpired ?? 0,
        invalidMedia: errors?.errorByReason.invalidMedia ?? 0,
        rateLimit: errors?.errorByReason.apiRateLimit ?? 0,
        unknown: errors?.errorByReason.unknown ?? 0,
        isRealData: !!errors,
      },
    };
  }, [publishingAnalytics, publishingStats]);

  // Conversation Metrics
  const conversationMetrics = useMemo(() => {
    return {
      total:
        conversationSummary?.totalConversations ??
        usageAnalytics?.totalConversations ??
        0,
      completed: conversationSummary?.completedConversations ?? 0,
      abandoned: conversationSummary?.abandonedConversations ?? 0,
      completionRate:
        conversationSummary?.completionRatePercent ??
        usageAnalytics?.conversationCompletionRatePercent ??
        0,
      abandonmentRate:
        conversationSummary?.abandonmentRatePercent ??
        usageAnalytics?.conversationAbandonmentRatePercent ??
        0,
      regenerationRate: conversationSummary?.regenerationRatePercent ?? 0,
      regeneratedItems: conversationSummary?.regeneratedItems ?? 0,
    };
  }, [conversationSummary, usageAnalytics]);

  // Peak Hours Data
  const peakHoursData = useMemo(() => {
    const hourlyData =
      conversationTiming?.hourlyCounts ?? usageAnalytics?.peakUsageHours ?? [];
    const peakHour = conversationTiming?.peakHour ?? 0;

    return {
      hourlyData,
      peakHour,
    };
  }, [conversationTiming, usageAnalytics]);

  // Monthly Breakdown (uses fixed API call - not affected by daily filter)
  const monthlyBreakdown = useMemo(() => {
    return conversationMonthlyFixed?.monthlyCounts ?? [];
  }, [conversationMonthlyFixed]);

  // Daily Conversation Trends (for selected month/year - controlled by filter)
  const dailyConversationTrends = useMemo(() => {
    return conversationMonthlyFiltered?.dailyCounts ?? [];
  }, [conversationMonthlyFiltered]);

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48 bg-card" />
          <Skeleton className="h-4 w-96 bg-card" />
        </div>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="bg-card">
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="w-full h-80 bg-card" />
          <Card className="w-full h-80 bg-card" />
        </div>
      </div>
    );
  }

  return (
    <AnalyticsPresentation
      selectedDays={selectedDays}
      onDaysChange={setSelectedDays}
      selectedPlatform={selectedPlatform}
      onPlatformChange={setSelectedPlatform}
      selectedContentType={selectedContentType}
      onContentTypeChange={setSelectedContentType}
      onRefresh={handleRefresh}
      isLoading={isLoading}
      isDark={isDark}
      contentGenerationMetrics={contentGenerationMetrics}
      publishingMetrics={publishingMetrics}
      schedulerMetrics={schedulerMetrics}
      publishingErrors={publishingErrors}
      conversationMetrics={conversationMetrics}
      peakHoursData={peakHoursData}
      monthlyBreakdown={monthlyBreakdown}
      // Daily conversation trends props
      dailyConversationTrends={dailyConversationTrends}
      selectedYear={selectedYear}
      selectedMonth={selectedMonth}
      onYearChange={setSelectedYear}
      onMonthChange={setSelectedMonth}
      isDailyTrendsLoading={isConversationMonthlyFilteredLoading}
    />
  );
}
