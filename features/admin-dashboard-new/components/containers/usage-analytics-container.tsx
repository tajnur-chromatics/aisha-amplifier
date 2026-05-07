"use client";

import { useMemo, useState } from "react";
import { useUsageAnalytics } from "@/features/admin-dashboard-new/hooks/use-admin-new-endpoints";
import { useTheme } from "next-themes";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  UsageAnalyticsPresentation,
  UsageAnalyticsPresentationProps,
} from "@/features/admin-dashboard-new/components/layers/usage-analytics-presentation";

export function UsageAnalyticsContainer() {
  const [selectedDays, setSelectedDays] = useState<number>(30);
  const [showLocalTime, setShowLocalTime] = useState(false);

  const { data, isLoading, refetch } = useUsageAnalytics(selectedDays);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Calculate user timezone offset
  const userOffset = useMemo(() => {
    return new Date().getTimezoneOffset() / -60;
  }, []);

  // Calculate usage metrics
  const usageMetrics = useMemo(() => {
    return {
      totalConversations: data?.totalConversations ?? 0,
      totalMessages: data?.totalMessagesExchanged ?? 0,
      avgMessagesPerConversation: data?.averageMessagesPerConversation ?? 0,
      completionRate: data?.conversationCompletionRatePercent ?? 0,
      abandonmentRate: data?.conversationAbandonmentRatePercent ?? 0,
    };
  }, [data]);

  // Transform peak usage hours data based on timezone preference
  const adjustedPeakUsageData = useMemo(() => {
    if (!data?.peakUsageHours) return [];

    if (!showLocalTime) return data.peakUsageHours;

    return data.peakUsageHours.map((item) => {
      let localHour = item.hourUtc + userOffset;
      if (localHour >= 24) localHour -= 24;
      if (localHour < 0) localHour += 24;

      return { ...item, hourUtc: localHour };
    });
  }, [data, showLocalTime, userOffset]);

  // Peak usage data with toggle handler
  const peakUsageData = useMemo(
    () => ({
      adjustedData: adjustedPeakUsageData,
      showLocalTime,
      onToggleTimeZone: () => setShowLocalTime(!showLocalTime),
    }),
    [adjustedPeakUsageData, showLocalTime]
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
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
            {[...Array(3)].map((_, i) => (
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
          <div className="grid grid-cols-1 mt-4">
            <Card className="w-full h-100 bg-card"></Card>
          </div>
          <div className="grid grid-cols-1 mt-4">
            <Card className="w-full h-100 bg-card"></Card>
          </div>
          <div className="grid grid-cols-1 mt-4">
            <Card className="w-full h-100 bg-card"></Card>
          </div>
        </div>
      </div>
    );
  }

  // Prepare props for presentation component
  const presentationProps: UsageAnalyticsPresentationProps = {
    isLoading: false,
    usageMetrics,
    dailyConversationCounts: data?.dailyConversationCounts ?? [],
    weeklyConversationCounts: data?.weeklyConversationCounts ?? [],
    monthlyConversationCounts: data?.monthlyConversationCounts ?? [],
    peakUsageData,
    selectedDays,
    onDaysChange: setSelectedDays,
    onRefresh: refetch,
    isDark,
  };

  return <UsageAnalyticsPresentation {...presentationProps} />;
}
