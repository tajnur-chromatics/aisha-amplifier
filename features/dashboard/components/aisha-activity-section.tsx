"use client";

import { useState } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { SchedulerDetailSheet } from "@/features/aisha-scheduler/components/detail-sheet/scheduler-detail-sheet";
import { AishaScheduler } from "@/features/aisha-scheduler/types";
import { RecentAiActivityItem } from "@/features/brand-dashboard/components/recent-ai-activity-item";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";
import { cn } from "@/lib/utils";
import { DashboardActivity } from "../types";

interface AishaActivitySectionProps {
  activities: DashboardActivity[];
  onActivityClick?: (activity: DashboardActivity) => void;
}

export function AishaActivitySection({ activities }: AishaActivitySectionProps) {
  const displayActivities = activities.slice(0, 10);

  const [selectedItem, setSelectedItem] = useState<{
    entityId: number;
    activityType: number;
  } | null>(null);
  const [editPost, setEditPost] = useState<AishaScheduler | null>(null);

  const handleViewScheduler = (entityId: number, activityType: number) => {
    setSelectedItem({ entityId, activityType });
  };

  return (
    <div className="p-5 bg-white/35 dark:bg-white/5 rounded-xl">
      <div className="mb-3">
        <h1 className="font-medium text-[20px] mb-4">What Aisha has been doing</h1>
        <ScrollArea className="h-[380px]">
          <div className={cn("grid gap-2", displayActivities.length === 0 && "h-[380px]")}>
            {displayActivities.length > 0 ? (
              displayActivities.map((activity, index) => (
                <RecentAiActivityItem
                  key={`${activity.brandId}-${activity.activityType}-${index}`}
                  activity={activity}
                  onViewScheduler={handleViewScheduler}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <p>No recent activity</p>
                <p className="text-sm mt-1">Aisha will start working once brands are set up</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
      <SchedulerDetailSheet
        schedulerId={selectedItem?.entityId ?? null}
        open={!!selectedItem}
        onOpenChange={(open: boolean) => !open && setSelectedItem(null)}
        activityType={selectedItem?.activityType}
        onPostEdit={(post) => setEditPost(post)}
      />

      <EditPostModal post={editPost} open={!!editPost} onOpenChange={(open) => !open && setEditPost(null)} />
    </div>
  );
}
