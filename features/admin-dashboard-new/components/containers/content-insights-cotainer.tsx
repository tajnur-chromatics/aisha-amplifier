/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useState } from "react";
import {
  useContentInsights,
  useContentSummary,
} from "@/features/admin-dashboard-new/hooks/use-admin-new-endpoints";
import { useTheme } from "next-themes";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  ContentInsightsPresentation,
  ContentInsightsPresentationProps,
} from "@/features/admin-dashboard-new/components/layers/content-insights-presentation";

export function ContentInsightsContainer() {
  const [selectedDays, setSelectedDays] = useState<number>(30);
  const { data, isLoading, refetch } = useContentInsights(selectedDays);
  const {
    data: contentSummaryData,
    isLoading: isContentSummaryLoading,
    refetch: refetchContentSummary,
  } = useContentSummary(selectedDays);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const combinedIsLoading = isLoading || isContentSummaryLoading;

  const handleRefresh = () => {
    refetch();
    refetchContentSummary();
  };

  // Calculate content metrics
  const contentMetrics = useMemo(() => {
    const postsFailed = data?.postsFailed ?? 0;
    const imagesFailed = data?.imagesFailed ?? 0;
    const reelsFailed = data?.reelsFailed ?? 0;

    return {
      totalGenerations: data?.totalGenerations ?? 0,
      totalPosts: data?.totalPosts ?? 0,
      postsCompleted: data?.postsCompleted ?? 0,
      postsFailed,
      postsFailedHighlight: postsFailed > 0,
      totalImages: data?.totalImages ?? 0,
      imagesCompleted: data?.imagesCompleted ?? 0,
      imagesFailed,
      imagesFailedHighlight: imagesFailed > 0,
      totalReels: data?.totalReels ?? 0,
      reelsCompleted: data?.reelsCompleted ?? 0,
      reelsFailed,
      reelsFailedHighlight: reelsFailed > 0,
    };
  }, [data]);

  // Calculate generation performance metrics
  const generationPerformance = useMemo(() => {
    const totalCompleted = data?.totalCompleted ?? 0;
    const totalGenerations = data?.totalGenerations ?? 1; // Avoid division by zero
    const successRate =
      totalGenerations > 0
        ? ((totalCompleted / totalGenerations) * 100).toFixed(1)
        : 0;

    const syncTimeMs = data?.averageGenerationTimeSyncMs ?? 0;
    const asyncTimeMs = data?.averageGenerationTimeAsyncMs ?? 0;

    return {
      successRate,
      totalCompleted,
      totalGenerations: data?.totalGenerations ?? 0,
      syncGenerationTimeSeconds: (syncTimeMs / 1000).toFixed(2),
      syncGenerationWidthPercent: Math.min(syncTimeMs / 600, 100),
      asyncGenerationTimeSeconds: (asyncTimeMs / 1000).toFixed(2),
      asyncGenerationWidthPercent: Math.min(asyncTimeMs / 600, 100),
    };
  }, [data]);

  // Content distribution data
  const contentDistribution = useMemo(
    () => ({
      typeCounts: data?.typeCounts ?? [],
      mostGeneratedContentType: data?.mostGeneratedContentType ?? "N/A",
    }),
    [data]
  );

  // Failure reasons data
  const failureReasonsData = useMemo(
    () => ({
      failureReasons: data?.failureReasons ?? [],
      hasFailureReasons: (data?.failureReasons?.length ?? 0) > 0,
    }),
    [data]
  );

  // Content summary data (platform and type breakdowns)
  const contentSummary = useMemo(
    () => ({
      generated: contentSummaryData?.generated ?? {
        total: 0,
        published: 0,
        scheduled: 0,
        cancelled: 0,
      },
      platform: contentSummaryData?.platform ?? {
        generatedByPlatform: [],
        publishedByPlatform: [],
        publishRateByPlatform: [],
      },
      type: contentSummaryData?.type ?? {
        generatedByType: [],
        publishedByType: [],
        publishRateByType: [],
      },
    }),
    [contentSummaryData]
  );

  // Loading state
  if (combinedIsLoading) {
    return (
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-8 sm:h-9 w-48 sm:w-64 bg-card" />
          <Skeleton className="h-4 sm:h-5 w-64 sm:w-96 bg-card" />
        </div>
        <div className="space-y-4">
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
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
          <div className="grid grid-cols-1 mt-2">
            <Card className="w-full h-40 bg-card"></Card>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card className="w-full h-100 bg-card"></Card>
          <Card className="w-full h-100 bg-card"></Card>
        </div>
      </div>
    );
  }

  // Prepare props for presentation component
  const presentationProps: ContentInsightsPresentationProps = {
    isLoading: false,
    contentMetrics,
    generationPerformance,
    contentDistribution,
    failureReasons: failureReasonsData.failureReasons,
    hasFailureReasons: failureReasonsData.hasFailureReasons,
    contentSummary,
    selectedDays,
    onDaysChange: setSelectedDays,
    onRefresh: handleRefresh,
    isDark,
  };

  return <ContentInsightsPresentation {...presentationProps} />;
}
