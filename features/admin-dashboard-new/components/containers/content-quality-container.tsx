"use client";

import { useMemo, useState } from "react";
import { useContentQuality } from "@/features/admin-dashboard-new/hooks/use-admin-new-endpoints";
import { useTheme } from "next-themes";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  ContentQualityPresentation,
  ContentQualityPresentationProps,
} from "@/features/admin-dashboard-new/components/layers/content-quality-presentation";

export function ContentQualityContainer() {
  const [selectedDays, setSelectedDays] = useState<number>(30);
  const { data, isLoading, refetch } = useContentQuality(selectedDays);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Calculate quality metrics
  const qualityMetrics = useMemo(() => {
    const regenerationRate = data?.regenerationRatePercent ?? 0;
    const qualityScore = (100 - regenerationRate).toFixed(1);

    return {
      favoriteRate: data?.favoriteContentRatePercent ?? 0,
      contentWithNotes: data?.contentWithUserNotesCount ?? 0,
      regenerationRate,
      regeneratedCount: data?.regeneratedRequestsCount ?? 0,
      qualityScore,
    };
  }, [data]);

  // Prepare sentiment data with colors
  const sentimentData = useMemo(() => {
    if (!data?.sentimentDistribution) return [];

    const sentimentColors: Record<string, string> = {
      Positive: "#00C49F",
      Negative: "#FF8042",
      Neutral: "#FFBB28",
      Friendly: "#4CAF50",
      Professional: "#2196F3",
      Casual: "#9C27B0",
      Formal: "#607D8B",
      Enthusiastic: "#FF9800",
    };

    return data.sentimentDistribution.map((entry, index) => ({
      ...entry,
      fill: sentimentColors[entry.name] ?? ["#8884d8", "#82ca9d", "#ffc658", "#ff7300"][index % 4],
    }));
  }, [data]);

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
          <div className="grid grid-cols-1 mt-2">
            <Card className="w-full h-100 bg-card"></Card>
          </div>
        </div>
      </div>
    );
  }

  // Prepare props for presentation component
  const presentationProps: ContentQualityPresentationProps = {
    isLoading: false,
    qualityMetrics,
    sentimentData,
    selectedDays,
    onDaysChange: setSelectedDays,
    onRefresh: refetch,
    isDark,
  };

  return <ContentQualityPresentation {...presentationProps} />;
}
