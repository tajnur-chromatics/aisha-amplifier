"use client";

import { useMemo } from "react";
import { useSupportSummary } from "@/features/admin-dashboard-new/hooks/use-admin-new-endpoints";
import { useTheme } from "next-themes";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  SupportSummaryPresentation,
  SupportSummaryPresentationProps,
} from "@/features/admin-dashboard-new/components/layers/support-summary-presentation";

export function SupportSummaryContainer() {
  const { data, isLoading, refetch } = useSupportSummary();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Support metrics
  const supportMetrics = useMemo(
    () => ({
      totalTickets: data?.totalTickets ?? 0,
      openTickets: data?.openTickets ?? 0,
      inProgressTickets: data?.inProgressTickets ?? 0,
      resolvedTickets: data?.resolvedTickets ?? 0,
      closedTickets: data?.closedTickets ?? 0,
      reopenedTickets: data?.reopenedTickets ?? 0,
      averageResponseSeconds: data?.averageResponseSeconds ?? 0,
      averageConversationLength: data?.averageConversationLength ?? 0,
    }),
    [data]
  );

  // Ticket status distribution for pie chart
  const ticketStatusData = useMemo(
    () => [
      { name: "Open", value: data?.openTickets ?? 0, fill: "#FFBB28" },
      { name: "In Progress", value: data?.inProgressTickets ?? 0, fill: "#0088FE" },
      { name: "Resolved", value: data?.resolvedTickets ?? 0, fill: "#00C49F" },
      { name: "Closed", value: data?.closedTickets ?? 0, fill: "#8884d8" },
      { name: "Reopened", value: data?.reopenedTickets ?? 0, fill: "#FF8042" },
    ].filter((item) => item.value > 0),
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
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card className="w-full h-100 bg-card"></Card>
          <Card className="w-full h-100 bg-card"></Card>
        </div>
      </div>
    );
  }

  // Prepare props for presentation component
  const presentationProps: SupportSummaryPresentationProps = {
    isLoading: false,
    supportMetrics,
    ticketStatusData,
    onRefresh: refetch,
    isDark,
  };

  return <SupportSummaryPresentation {...presentationProps} />;
}
