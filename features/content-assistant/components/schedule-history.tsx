import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarClock, Clock, Eye } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { parseBackendTimestamp } from "@/utils/date";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { SchedulerDetailSheet } from "@/features/aisha-scheduler/components/detail-sheet";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";

interface ScheduleHistoryProps {
  schedules: AishaScheduler[];
  onScheduleAgain: () => void;
}

export function ScheduleHistory({
  schedules,
  onScheduleAgain,
}: ScheduleHistoryProps) {
  const [selectedSchedulerId, setSelectedSchedulerId] = useState<number | null>(
    null,
  );
  const [editPost, setEditPost] = useState<AishaScheduler | null>(null);

  if (!schedules || schedules.length === 0) {
    return null;
  }

  // Sort schedules by date (soonest first)
  const sortedSchedules = [...schedules].sort(
    (a, b) =>
      parseBackendTimestamp(a.whenToPublish).getTime() -
      parseBackendTimestamp(b.whenToPublish).getTime(),
  );

  const nextSchedule = sortedSchedules[0];
  const scheduledDate = parseBackendTimestamp(nextSchedule.whenToPublish);

  // Get unique platforms
  const platforms = [...new Set(schedules.map((s) => s.platform))];

  // Format the date
  const formattedDate = format(scheduledDate, "MMM d, yyyy 'at' h:mm a");
  const timeUntil = formatDistanceToNow(scheduledDate, { addSuffix: true });

  return (
    <div className="space-y-3 p-4 bg-muted/50 rounded-lg border">
      {/* Status Badge */}
      <div className="flex items-center gap-2">
        <CalendarClock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <span className="font-semibold text-sm">Scheduled</span>
      </div>

      {/* Scheduled Info */}
      <div className="space-y-2">
        <div className="flex items-start gap-2">
          <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">
              Scheduled {timeUntil}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formattedDate}
            </p>
          </div>
        </div>

        {/* Platform and Account */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground">Scheduled for:</span>
          {platforms.map((platform) => (
            <Badge
              key={platform}
              variant="outline"
              className="text-xs capitalize"
            >
              {platform}
            </Badge>
          ))}
        </div>

        {/* Show count if scheduled to multiple platforms */}
        {schedules.length > 1 && (
          <p className="text-xs text-muted-foreground">
            Scheduled {schedules.length} time{schedules.length > 1 ? "s" : ""}{" "}
            across {platforms.length} platform{platforms.length > 1 ? "s" : ""}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedSchedulerId(nextSchedule.bentoSchedulerId);
          }}
          variant="outline"
          size="sm"
          className="flex-1"
          data-testid="schedule-history-view-btn"
        >
          <Eye className="h-3.5 w-3.5 mr-1.5" />
          View
        </Button>
        <Button
          onClick={onScheduleAgain}
          variant="outline"
          size="sm"
          className="flex-1"
          data-testid="schedule-history-schedule-again-btn"
        >
          Schedule Again
        </Button>
      </div>

      {selectedSchedulerId && (
        <>
          <SchedulerDetailSheet
            schedulerId={selectedSchedulerId}
            open
            onOpenChange={(open) => !open && setSelectedSchedulerId(null)}
            onPostEdit={(post) => setEditPost(post)}
          />

          <EditPostModal
            post={editPost}
            open={!!editPost}
            onOpenChange={(open) => !open && setEditPost(null)}
          />
        </>
      )}
    </div>
  );
}
