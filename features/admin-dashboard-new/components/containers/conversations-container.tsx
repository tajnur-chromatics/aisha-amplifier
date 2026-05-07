"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ConversationsPresentationProps } from "@/features/admin-dashboard-new/components/layers/conversations-presentation";
import {
  useConversationIntelligence,
  useConversationMonthly,
  useConversationSummary,
  useConversationTiming,
} from "@/features/admin-dashboard-new/hooks/use-admin-new-endpoints";

const ConversationsPresentation = dynamic(
  () =>
    import("@/features/admin-dashboard-new/components/layers/conversations-presentation").then(
      (mod) => mod.ConversationsPresentation,
    ),
  { ssr: false },
);

export function ConversationsContainer() {
  const [selectedDays, setSelectedDays] = useState<number>(30);
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  const { data, isLoading, refetch } = useConversationIntelligence(selectedDays);
  const {
    data: summaryData,
    isLoading: isSummaryLoading,
    refetch: refetchSummary,
  } = useConversationSummary(selectedDays);
  const { data: timingData, isLoading: isTimingLoading, refetch: refetchTiming } = useConversationTiming();
  const {
    data: monthlyData,
    isLoading: isMonthlyLoading,
    refetch: refetchMonthly,
  } = useConversationMonthly(currentYear, currentMonth);

  const { theme } = useTheme();
  const isDark = theme === "dark";

  const combinedIsLoading = isLoading || isSummaryLoading || isTimingLoading || isMonthlyLoading;

  const handleRefresh = () => {
    refetch();
    refetchSummary();
    refetchTiming();
    refetchMonthly();
  };

  // Calculate conversation metrics
  const conversationMetrics = useMemo(
    () => ({
      totalConversations: data?.totalConversations ?? 0,
      abandonmentRatePercent: data?.abandonmentRatePercent ?? 0,
      abandonedConversations: data?.abandonedConversations ?? 0,
      avgGenerationsPerConversation: data?.averageGenerationsPerConversation.toFixed(2) ?? 0,
    }),
    [data],
  );

  // Prepare top conversation topics (limited to top 10)
  const topConversationTopics = useMemo(() => {
    if (!data?.topConversationTopics) return [];
    return data.topConversationTopics.slice(0, 10);
  }, [data]);

  // Prepare conversation status data
  const conversationStatusData = useMemo(
    () => ({
      completed: data?.completedConversations ?? 0,
      abandoned: data?.abandonedConversations ?? 0,
      autoArchived: data?.autoArchivedCount ?? 0,
      autoArchivedPercent: data?.autoArchivedPercent ?? 0,
    }),
    [data],
  );

  // Prepare conversation health data for pie chart
  const conversationHealthData = useMemo(
    () => [
      {
        name: "Completed",
        value: data?.completedConversations || 0,
        fill: "#00C49F",
      },
      {
        name: "Abandoned",
        value: data?.abandonedConversations || 0,
        fill: "#FF8042",
      },
    ],
    [data],
  );

  // Conversation summary data (completion/abandonment/regeneration rates)
  const conversationSummary = useMemo(
    () => ({
      completionRatePercent: summaryData?.completionRatePercent ?? 0,
      regeneratedItems: summaryData?.regeneratedItems ?? 0,
      regenerationRatePercent: summaryData?.regenerationRatePercent ?? 0,
    }),
    [summaryData],
  );

  // Conversation timing data (hourly distribution)
  const conversationTiming = useMemo(
    () => ({
      hourlyCounts: timingData?.hourlyCounts ?? [],
      peakHour: timingData?.peakHour ?? 0,
    }),
    [timingData],
  );

  // Conversation monthly data (daily trends for current month)
  const conversationMonthly = useMemo(
    () => ({
      dailyCounts: monthlyData?.dailyCounts ?? [],
      monthlyCounts: monthlyData?.monthlyCounts ?? [],
      currentMonth: currentMonth,
      currentYear: currentYear,
    }),
    [monthlyData, currentMonth, currentYear],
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
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card className="w-full h-100 bg-card"></Card>
          <Card className="w-full h-100 bg-card"></Card>
        </div>
      </div>
    );
  }

  // Prepare props for presentation component
  const presentationProps: ConversationsPresentationProps = {
    isLoading: false,
    conversationMetrics,
    topConversationTopics,
    conversationStatusData,
    conversationHealthData,
    conversationSummary,
    conversationTiming,
    conversationMonthly,
    selectedDays,
    onDaysChange: setSelectedDays,
    onRefresh: handleRefresh,
    isDark,
  };

  return <ConversationsPresentation {...presentationProps} />;
}
