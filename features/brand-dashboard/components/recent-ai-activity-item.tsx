import Link from "next/link";
import { ActivityStatus, type DashboardActivity } from "@/features/dashboard/types";
import { ACTIVITY_FEATURE_MAP, CRITICAL_ACTIVITY_TYPES } from "@/features/dashboard/utils/constants";
import { formatActivityTimeDescription } from "@/features/dashboard/utils/format-activity-time";
import { cn } from "@/lib/utils";
import { getActivityIcon } from "../utils";

interface RecentAiActivityItemProps {
  activity: DashboardActivity;
  onViewScheduler?: (entityId: number, activityType: number) => void;
}

export function RecentAiActivityItem({ activity, onViewScheduler }: RecentAiActivityItemProps) {
  const { activityType, activityStatus, brandId, entityId } = activity;
  const isCritical = activityStatus !== ActivityStatus.Completed && CRITICAL_ACTIVITY_TYPES.includes(activityType);
  const feature = ACTIVITY_FEATURE_MAP[activityType as keyof typeof ACTIVITY_FEATURE_MAP];

  const isContentStudio = feature === "content-studio";

  const handleRedirectUrl = (feature: string) => {
    switch (feature) {
      case "engagement-center":
        return `/brands/${brandId}/engagement-center?status=AI+replied`;
      case "content-hub":
        return `/brands/${brandId}/content-hub/feed`;
      case "settings":
        return `/brands/${brandId}/settings?step=2`;
      default:
        return `/brands/${brandId}/overview`;
    }
  };

  return (
    <div
      key={`${activity.activityType}-${activity.entityId}`}
      className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-white/5"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="rounded-lg w-12 h-12 min-w-12 flex items-center justify-center bg-[#EF44440D]">
          {getActivityIcon(activity)}
        </div>
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-medium">{activity.title}</p>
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
          href={handleRedirectUrl(feature) as string}
        >
          {isCritical ? "Review" : "View"}
        </Link>
      )}
    </div>
  );
}
