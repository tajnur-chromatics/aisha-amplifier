"use client";

import { Info } from "lucide-react";
import { useState } from "react";
import CalenderBlur from "@/assets/icons/icons-v2/calender-blur";
import ChartBlur from "@/assets/icons/icons-v2/chart-blur";
import MessageBlur from "@/assets/icons/icons-v2/message-blur";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDashboardBrands } from "@/features/dashboard/hooks/use-dashboard-brands";
import { DateRangeFilter, getDefaultDateRange } from "./date-range-filter";

interface PerformanceOverviewProps {
  brandId: number | undefined;
}

function formatDateShort(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function PerformanceOverview({ brandId }: PerformanceOverviewProps) {
  const [dateRange, setDateRange] = useState(getDefaultDateRange);

  const { data: brandsData, isLoading } = useDashboardBrands({
    brandId,
    fromDate: dateRange.from.toISOString(),
    toDate: dateRange.to.toISOString(),
  });

  const brandStats = brandsData?.brandSummaries?.[0];
  const dateLabel = `${formatDateShort(dateRange.from)} - ${formatDateShort(dateRange.to)}`;

  return (
    <div className="bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 rounded-xl p-3 flex-1 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h1 className="flex items-center gap-2 text-xl font-medium">Performance Overview</h1>
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-white/10 border border-white/10 dark:border-white/12 rounded-xl p-3">
          <div className="flex items-center gap-6">
            <MessageBlur className="w-8 h-8 ml-3" />
            <div>
              {isLoading ? (
                <Skeleton className="h-8 w-12 rounded-md" />
              ) : (
                <h1 className="text-2xl font-medium">{brandStats?.postScheduledCount ?? 0}</h1>
              )}
              <p className="text-lg text-gray-600 dark:text-gray-400">Scheduled</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">{dateLabel}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-white/10 border border-white/10 dark:border-white/12 rounded-xl p-3">
          <div className="flex items-center gap-6">
            <CalenderBlur className="w-8 h-8 ml-3" />
            <div>
              {isLoading ? (
                <Skeleton className="h-8 w-12 rounded-md" />
              ) : (
                <h1 className="text-2xl font-medium">{brandStats?.postPublishedCount ?? 0}</h1>
              )}
              <p className="text-lg text-gray-600 dark:text-gray-400">Published</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">{dateLabel}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-white/10 border border-white/10 dark:border-white/12 rounded-xl p-3">
          <div className="flex items-center gap-6">
            <ChartBlur className="w-8 h-8 ml-3" />
            <div>
              {isLoading ? (
                <Skeleton className="h-8 w-16 rounded-md" />
              ) : (
                <h1 className="text-2xl font-medium">
                  {brandStats?.engagementRate != null && brandStats.engagementRate > 0
                    ? `${brandStats.engagementRate.toFixed(2)}%`
                    : "—"}
                </h1>
              )}
              <p className="flex items-center gap-1 text-lg text-gray-600 dark:text-gray-400">
                Engagement
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      The percentage of people who interacted with your content (liked, commented, or shared) out of
                      everyone who saw it.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">{dateLabel}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
