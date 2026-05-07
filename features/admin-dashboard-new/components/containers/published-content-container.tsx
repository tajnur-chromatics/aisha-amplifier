"use client";

import { useMemo, useState } from "react";
import { usePublishingStats } from "@/features/admin-dashboard-new/hooks/use-admin-new-endpoints";
import { useTheme } from "next-themes";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  PublishedContentPresentation,
  PublishedContentPresentationProps,
} from "@/features/admin-dashboard-new/components/layers/published-content-presentation";

export function PublishedContentContainer() {
  const [selectedDays, setSelectedDays] = useState<number>(30);
  const { data, isLoading, refetch } = usePublishingStats(selectedDays);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Calculate publishing metrics
  const publishingMetrics = useMemo(
    () => ({
      publishedCount: data?.publishedCount ?? 0,
      publishingSuccessRate: data?.publishingSuccessRatePercent ?? 0,
      failedCount: data?.failedCount ?? 0,
      unpublishedCount: data?.unpublishedCount ?? 0,
    }),
    [data]
  );

  // Prepare publishing overview data for pie chart
  const publishingOverviewData = useMemo(
    () => [
      {
        name: "Published",
        value: data?.publishedCount || 0,
        fill: "#E4AACB",
      },
      {
        name: "Failed",
        value: data?.failedCount || 0,
        fill: "#9386BC",
      },
      {
        name: "Unpublished",
        value: data?.unpublishedCount || 0,
        fill: "#AEBDA7",
      },
    ],
    [data]
  );

  // Filter and prepare popular platforms data
  const popularPlatforms = useMemo(() => {
    if (!data?.mostPopularPublishingPlatforms) return [];

    return data.mostPopularPublishingPlatforms
      .filter(
        (platform) =>
          platform.name.toLowerCase() === "facebook" ||
          platform.name.toLowerCase() === "instagram"
      )
      .slice(0, 8);
  }, [data]);

  // Prepare publishing errors data
  const publishingErrorsData = useMemo(
    () => ({
      errorsByPlatform: data?.publishingErrorsByPlatform ?? [],
      totalErrorEntries: data?.totalErrorEntries ?? 0,
      hasErrors: (data?.publishingErrorsByPlatform?.length ?? 0) > 0,
    }),
    [data]
  );

  // Loading state
  if (isLoading) {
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
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card className="w-full h-100 bg-card"></Card>
          <Card className="w-full h-100 bg-card"></Card>
          <Card className="w-full h-100 bg-card"></Card>
        </div>
      </div>
    );
  }

  // Prepare props for presentation component
  const presentationProps: PublishedContentPresentationProps = {
    isLoading: false,
    publishingMetrics,
    publishingOverviewData,
    popularPlatforms,
    publishingErrorsData,
    selectedDays,
    onDaysChange: setSelectedDays,
    onRefresh: refetch,
    isDark,
  };

  return <PublishedContentPresentation {...presentationProps} />;
}
