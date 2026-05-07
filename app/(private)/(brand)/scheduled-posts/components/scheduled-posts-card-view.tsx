"use client";

import { useState } from "react";
import { useSchedules } from "@/features/scheduling/hooks/use-scheduling";
import type {
  PlatformType,
  ScheduleListItem,
} from "@/features/scheduling/types";
import { ScheduledPostCard } from "./scheduled-post-card";
import { EditScheduleDialog } from "./edit-schedule-dialog";
import { DeleteScheduleDialog } from "./delete-schedule-dialog";
import { Loader2 } from "lucide-react";
import { isToday, isTomorrow, isThisWeek } from "date-fns";
import { ensureUtcTimestamp } from "@/utils/date";
import { useShowAiTraining } from "@/hooks/use-show-ai-training";

interface ScheduledPostsCardViewProps {
  selectedPlatform: PlatformType | "all";
  publishedFilter: "all" | "published" | "not-published";
}

export function ScheduledPostsCardView({
  selectedPlatform,
  publishedFilter,
}: ScheduledPostsCardViewProps) {
  const showAiTraining = useShowAiTraining();
  const [scheduleToEdit, setScheduleToEdit] = useState<ScheduleListItem | null>(
    null
  );
  const [scheduleToDelete, setScheduleToDelete] = useState<number | null>(null);

  // Convert publishedFilter to IsPublished parameter
  const getIsPublishedParam = () => {
    if (publishedFilter === "all") return undefined;
    if (publishedFilter === "published") return true;
    return false;
  };

  // Fetch schedules
  const { data: schedules, isLoading } = useSchedules({
    Platform: selectedPlatform === "all" ? undefined : selectedPlatform,
    IsPublished: getIsPublishedParam(),
  });

  // Group schedules (no search filtering)
  const filterAndGroupSchedules = () => {
    if (!schedules) return { today: [], tomorrow: [], thisWeek: [], later: [] };

    // Group by date
    const grouped = {
      today: [] as ScheduleListItem[],
      tomorrow: [] as ScheduleListItem[],
      thisWeek: [] as ScheduleListItem[],
      later: [] as ScheduleListItem[],
    };

    schedules.forEach((schedule) => {
      const scheduledDate = new Date(
        ensureUtcTimestamp(schedule.whenToPublish)
      );

      if (isToday(scheduledDate)) {
        grouped.today.push(schedule);
      } else if (isTomorrow(scheduledDate)) {
        grouped.tomorrow.push(schedule);
      } else if (isThisWeek(scheduledDate, { weekStartsOn: 0 })) {
        grouped.thisWeek.push(schedule);
      } else {
        grouped.later.push(schedule);
      }
    });

    // Sort each group by time
    Object.keys(grouped).forEach((key) => {
      grouped[key as keyof typeof grouped].sort(
        (a, b) =>
          new Date(ensureUtcTimestamp(a.whenToPublish)).getTime() -
          new Date(ensureUtcTimestamp(b.whenToPublish)).getTime()
      );
    });

    return grouped;
  };

  const groupedSchedules = filterAndGroupSchedules();
  const totalSchedules =
    groupedSchedules.today.length +
    groupedSchedules.tomorrow.length +
    groupedSchedules.thisWeek.length +
    groupedSchedules.later.length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (totalSchedules === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-4">
        <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
          <Loader2 className="h-10 w-10 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No scheduled posts</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          {showAiTraining
            ? "You don't have any scheduled posts yet. Schedule a post from the content assistant or AI generated posts."
            : "AI-assisted drafts will appear here once you create them. Use your saved preferences and guidelines to draft, review, and schedule posts."}
        </p>
      </div>
    );
  }

  const renderGroup = (title: string, posts: ScheduleListItem[]) => {
    if (posts.length === 0) return null;

    return (
      <div key={title} className="mb-8">
        <h2 className="text-lg font-semibold mb-4 px-6">
          {title} ({posts.length})
        </h2>
        <div className="flex flex-col gap-6 px-6">
          {posts.map((schedule) => (
            <ScheduledPostCard
              key={schedule.customGeneratorPublishSchedulerId}
              schedule={schedule}
              onEdit={setScheduleToEdit}
              onDelete={setScheduleToDelete}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="h-full overflow-y-auto py-6">
        {renderGroup("Today", groupedSchedules.today)}
        {renderGroup("Tomorrow", groupedSchedules.tomorrow)}
        {renderGroup("This Week", groupedSchedules.thisWeek)}
        {renderGroup("Later", groupedSchedules.later)}
      </div>

      {/* Edit Dialog */}
      {scheduleToEdit && (
        <EditScheduleDialog
          schedule={scheduleToEdit}
          open={!!scheduleToEdit}
          onOpenChange={(open) => !open && setScheduleToEdit(null)}
        />
      )}

      {/* Delete Dialog */}
      {scheduleToDelete !== null && (
        <DeleteScheduleDialog
          scheduleId={scheduleToDelete}
          open={scheduleToDelete !== null}
          onOpenChange={(open) => !open && setScheduleToDelete(null)}
        />
      )}
    </>
  );
}
