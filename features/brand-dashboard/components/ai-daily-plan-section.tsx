"use client";

import { useVirtualizer } from "@tanstack/react-virtual";
import { CalendarClock } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { SchedulerDetailSheet } from "@/features/aisha-scheduler/components/detail-sheet";
import { AishaScheduler } from "@/features/aisha-scheduler/types";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";
import type { DashboardActivity } from "@/features/dashboard/types";
import { DailyPlanItem } from "./daily-plan-item";

interface AiDailyPlanSectionProps {
  upcomingActivities: DashboardActivity[] | undefined;
  onActivityChanged: () => void;
}

export function AiDailyPlanSection({ upcomingActivities, onActivityChanged }: AiDailyPlanSectionProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const [selectedItem, setSelectedItem] = useState<{
    schedulerId: number;
    activityType: number;
  } | null>(null);
  const [editPost, setEditPost] = useState<AishaScheduler | null>(null);

  const virtualizer = useVirtualizer({
    count: upcomingActivities?.length ?? 0,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 72, // Estimated height of each DailyPlanItem
    overscan: 3,
    gap: 16, // Matches the gap-4 (16px) from the original grid
  });

  const handleViewScheduler = useCallback((entityId: number, activityType: number) => {
    setSelectedItem({ schedulerId: entityId, activityType });
  }, []);

  return (
    <div className="bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 rounded-xl p-3 mt-3 flex-1 flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-xl font-medium">AI Daily Plan</h1>
      </div>
      {upcomingActivities && upcomingActivities.length > 0 ? (
        <div className="mt-3 h-80 md:h-72 overflow-y-auto overflow-x-hidden" ref={parentRef}>
          <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const activity = upcomingActivities[virtualRow.index];
              return (
                <div
                  key={`${activity.activityType}-${activity.entityId}-${virtualRow.index}`}
                  ref={virtualizer.measureElement}
                  data-index={virtualRow.index}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <DailyPlanItem activity={activity} onViewScheduler={handleViewScheduler} />
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="h-80 md:h-72 flex items-center justify-center">
          <div className="flex flex-col items-center justify-center gap-3" data-testid="ai-daily-plan-empty">
            <div className="rounded-full bg-gray-100 dark:bg-white/10 p-4">
              <CalendarClock className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-300">No upcoming activities planned</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Schedule content to see your daily plan here
              </p>
            </div>
          </div>
        </div>
      )}

      <SchedulerDetailSheet
        schedulerId={selectedItem?.schedulerId ?? null}
        open={!!selectedItem}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedItem(null);
            onActivityChanged();
          }
        }}
        activityType={selectedItem?.activityType}
        onPostEdit={(post) => setEditPost(post)}
      />

      <EditPostModal
        post={editPost}
        open={!!editPost}
        onOpenChange={(open) => {
          if (!open) {
            setEditPost(null);
            onActivityChanged();
          }
        }}
      />
    </div>
  );
}
