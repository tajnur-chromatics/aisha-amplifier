"use client";

import AlarmHeart from "@/assets/icons/icons-v2/alarm-heart-icon";
import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";

interface DashboardStatsV2Props {
  timesSavedThisMonth: number;
  timesSavedLastMonth: number;
  actionsToday: number;
  approvalsRequiredToday: number;
}

function calculateTimeSavedChange(
  thisMonth: number,
  lastMonth: number,
): { value: string; isPositive: boolean } {
  if (lastMonth === 0) {
    return thisMonth > 0
      ? { value: "+100%", isPositive: true }
      : { value: "+0%", isPositive: true };
  }
  const change = ((thisMonth - lastMonth) / lastMonth) * 100;
  const isPositive = change >= 0;
  return {
    value: `${isPositive ? "+" : ""}${change.toFixed(0)}%`,
    isPositive,
  };
}

function formatTimeSaved(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = Math.floor(totalMinutes % 60);

  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function DashboardStatsV2({
  timesSavedThisMonth,
  timesSavedLastMonth,
  actionsToday,
  approvalsRequiredToday,
}: DashboardStatsV2Props) {
  const timeSavedChange = calculateTimeSavedChange(
    timesSavedThisMonth,
    timesSavedLastMonth,
  );

  return (
    <div className="shadow-sm rounded-xl p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
        {/* Time Saved */}
        <div className="border-b sm:border-b-0 sm:border-r pb-3 sm:pb-0 sm:pr-4 border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <AlarmHeart className="text-[#EF4444] w-5 h-5 shrink-0" />
            <span className="text-sm font-medium">Time Saved</span>
          </div>
          <h1 className="text-2xl font-medium">
            {formatTimeSaved(timesSavedThisMonth)}
          </h1>
          <p
            className={`text-sm mt-0.5 ${
              timeSavedChange.isPositive ? "text-green-500" : "text-red-500"
            }`}
          >
            {timeSavedChange.value} from last month
          </p>
        </div>

        {/* Aisha Actions Today */}
        <div className="pt-3 sm:pt-0 sm:pl-4">
          <div className="flex items-center gap-2 mb-2">
            <NewAiIcon className="text-[#EF4444] w-5 h-5 shrink-0" />
            <span className="text-sm font-medium">Aisha Actions Today</span>
          </div>
          <h1 className="text-2xl font-medium">{actionsToday}</h1>
          <p className="text-blue-500 text-sm mt-0.5">
            {approvalsRequiredToday > 0
              ? `${approvalsRequiredToday} items pending your review`
              : "No items pending for review"}
          </p>
        </div>
      </div>
    </div>
  );
}
