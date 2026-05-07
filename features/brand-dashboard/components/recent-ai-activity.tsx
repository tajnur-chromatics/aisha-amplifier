import { useVirtualizer } from "@tanstack/react-virtual";
import { Activity, Info } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { SchedulerDetailSheet } from "@/features/aisha-scheduler/components/detail-sheet/scheduler-detail-sheet";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";
import { type DashboardActivity } from "@/features/dashboard/types";
import { RecentAiActivityItem } from "./recent-ai-activity-item";

interface RecentAiActivityProps {
  recentActivities: DashboardActivity[] | undefined;
  isLoading: boolean;
}

export function RecentAiActivity({ recentActivities, isLoading }: RecentAiActivityProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const [editPost, setEditPost] = useState<AishaScheduler | null>(null);
  const [selectedItem, setSelectedItem] = useState<{
    entityId: number;
    activityType: number;
  } | null>(null);

  const virtualizer = useVirtualizer({
    count: recentActivities?.length ?? 0,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 88,
    overscan: 5,
    gap: 12,
  });

  const handleViewScheduler = useCallback((entityId: number, activityType: number) => {
    setSelectedItem({ entityId, activityType });
  }, []);

  return (
    <div className="col-span-1 xl:col-span-2 bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 rounded-xl p-3 flex flex-col">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-xl font-medium">
          Recent AI Activity
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="w-5 h-5 text-gray-500" />
            </TooltipTrigger>
            <TooltipContent>
              <p>Your recent activity history. </p>
              <p>Includes scheduled posts, published posts, and AI actions taken.</p>
            </TooltipContent>
          </Tooltip>
        </h3>
      </div>
      <div className="mt-3 h-75 overflow-y-auto overflow-x-hidden" ref={parentRef}>
        {isLoading ? (
          <RecentAiActivitySkeleton />
        ) : recentActivities && recentActivities.length > 0 ? (
          <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const activity = recentActivities[virtualRow.index];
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
                  <RecentAiActivityItem activity={activity} onViewScheduler={handleViewScheduler} />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-center">
            <Activity className="w-10 h-10 stroke-1 text-gray-700 dark:text-gray-300" />
            <p className="text-gray-700 dark:text-gray-300 font-medium">No activity yet</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1.5 max-w-xs">
              Your scheduled posts, publications, and AI actions will appear here
            </p>
          </div>
        )}
      </div>

      {selectedItem && (
        <SchedulerDetailSheet
          schedulerId={selectedItem?.entityId ?? null}
          open={!!selectedItem}
          onOpenChange={(open: boolean) => !open && setSelectedItem(null)}
          activityType={selectedItem?.activityType}
          onPostEdit={(post) => setEditPost(post)}
        />
      )}

      {editPost && (
        <EditPostModal post={editPost} open={!!editPost} onOpenChange={(open) => !open && setEditPost(null)} />
      )}
    </div>
  );
}

function RecentAiActivitySkeleton() {
  return (
    <div className="flex flex-col gap-3 h-75">
      <Skeleton className="rounded-xl h-18" />
      <Skeleton className="rounded-xl h-18" />
      <Skeleton className="rounded-xl h-18" />
      <Skeleton className="rounded-xl h-18" />
    </div>
  );
}
