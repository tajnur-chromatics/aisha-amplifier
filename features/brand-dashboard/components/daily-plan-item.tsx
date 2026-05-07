"use client";

import Link from "next/link";
import { type DashboardActivity } from "@/features/dashboard/types";
import { ACTIVITY_FEATURE_MAP, CRITICAL_ACTIVITY_TYPES } from "@/features/dashboard/utils/constants";
import { formatActivityTimeDescription } from "@/features/dashboard/utils/format-activity-time";
import { cn } from "@/lib/utils";
import { getActivityIcon } from "../utils";

interface DailyPlanItemProps {
  activity: DashboardActivity;
  onViewScheduler?: (entityId: number, activityType: number) => void;
}

export function DailyPlanItem({ activity, onViewScheduler }: DailyPlanItemProps) {
  const { activityType, brandId, entityId } = activity;
  const isCritical = CRITICAL_ACTIVITY_TYPES.includes(activityType);
  const feature = ACTIVITY_FEATURE_MAP[activityType as keyof typeof ACTIVITY_FEATURE_MAP];

  const isContentStudio = feature === "content-studio";

  let redirectUrl = `/brands/${brandId}/${feature}?details=${entityId}`;
  if (feature === "engagement-center") redirectUrl += "&tab=all";

  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-white/5">
      <div className="flex items-center gap-3">
        <div className="rounded-lg w-12 h-12 flex items-center justify-center bg-[#EF44440D]">
          {getActivityIcon(activity)}
        </div>
        <div>
          <h1>{activity.title}</h1>
          <p className="text-sm text-gray-500">
            {formatActivityTimeDescription(activity.startedAt, activity.endedAt, activity.activityType)}
          </p>
        </div>
      </div>

      {isContentStudio && onViewScheduler ? (
        entityId > 0 && (
          <button
            type="button"
            data-testid="daily-plan-view-button"
            className={cn(
              "flex items-center justify-center h-8 w-16 min-w-16 rounded-md font-medium text-xs cursor-pointer",
              isCritical ? "bg-red-500/10 text-red-500" : "bg-blue-500/10 text-blue-500",
            )}
            onClick={() => onViewScheduler(entityId, activityType)}
          >
            {isCritical ? "Review" : "View"}
          </button>
        )
      ) : (
        <Link
          className={cn(
            "flex items-center justify-center h-8 w-16 min-w-16 rounded-md font-medium text-xs cursor-pointer",
            isCritical ? "bg-red-500/10 text-red-500" : "bg-blue-500/10 text-blue-500",
          )}
          href={redirectUrl}
        >
          {isCritical ? "Review" : "View"}
        </Link>
      )}
    </div>
  );
}
