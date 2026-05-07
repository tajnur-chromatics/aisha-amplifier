"use client";

import { format } from "date-fns";
import { CalendarClock, Clock, Loader2, Sparkles, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { TimePicker12h } from "@/components/ui/time-picker";
import { useUpdateAishaScheduler } from "@/features/aisha-scheduler/hooks";
import type { AishaScheduler, UpdateAishaSchedulerRequest } from "@/features/aisha-scheduler/types";
import type { PostingTimeResponse } from "@/features/posting-time";
import { isScheduledTimeMatchingRecommendation, usePostingTimes } from "@/features/posting-time";
import { cn } from "@/lib/utils";
import { ensureUtcTimestamp, formatDateForBackend } from "@/utils/date";

interface RescheduleDialogProps {
  schedule: AishaScheduler;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRescheduleSuccess: () => void;
}

/**
 * Format AI recommended time for display in local timezone
 */
const formatRecommendedTime = (dayOfWeek: number, hourUtc: number) => {
  const now = new Date();
  const currentDayOfWeek = now.getUTCDay();
  let daysUntil = dayOfWeek - currentDayOfWeek;
  if (daysUntil <= 0) daysUntil += 7;

  const targetDate = new Date(now);
  targetDate.setUTCDate(targetDate.getUTCDate() + daysUntil);
  targetDate.setUTCHours(hourUtc, 0, 0, 0);

  return format(targetDate, "EEEE 'at' h:mm a");
};

export function RescheduleDialog({ schedule, open, onOpenChange, onRescheduleSuccess }: RescheduleDialogProps) {
  const updateMutation = useUpdateAishaScheduler();

  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState("");
  const [aiOptimalTime, setAiOptimalTime] = useState(false);

  // Fetch AI posting times when dialog opens
  const {
    data: postingTimes,
    isLoading: isLoadingTimes,
    isError: isTimesError,
  } = usePostingTimes(schedule.userPageTokenId, open);

  // Initialize from schedule when dialog opens
  useEffect(() => {
    if (open && schedule) {
      const d = new Date(ensureUtcTimestamp(schedule.whenToPublish));
      setSelectedDate(d);
      const h = d.getHours().toString().padStart(2, "0");
      const m = d.getMinutes().toString().padStart(2, "0");
      setSelectedTime(`${h}:${m}`);
      setAiOptimalTime(false);
    }
  }, [open, schedule]);

  const hasAiData = postingTimes !== undefined && postingTimes.length > 0;

  // Post name for subtitle
  const postName = schedule.content.textContent?.slice(0, 50) || "Untitled post";

  // Check if the selected date+time is in the past (only matters when today is selected)
  const isPastDateTime = useMemo(() => {
    if (!selectedDate || !selectedTime) return false;
    const [h, m] = selectedTime.split(":").map(Number);
    if (isNaN(h) || isNaN(m)) return false;
    const selected = new Date(selectedDate);
    selected.setHours(h, m, 0, 0);
    return selected.getTime() < Date.now();
  }, [selectedDate, selectedTime]);

  // Formatted summary of selected date/time
  const scheduleSummary = useMemo(() => {
    if (!selectedDate || !selectedTime) return "Select Date & Time";
    const [h, m] = selectedTime.split(":").map(Number);
    const timeDate = new Date();
    timeDate.setHours(h, m, 0, 0);
    return `${format(selectedDate, "EEE, MMM d")} at ${format(timeDate, "hh:mm a")}`;
  }, [selectedDate, selectedTime]);

  const handleAiToggle = (checked: boolean) => {
    setAiOptimalTime(checked);
  };

  /**
   * Build the Aisha update request — 4 fields only.
   */
  const buildAishaUpdateRequest = (newPublishTime: string): UpdateAishaSchedulerRequest => ({
    bentoSchedulerId: schedule.bentoSchedulerId,
    whenToPublish: newPublishTime,
    platform: schedule.platform,
    userPageTokenId: schedule.userPageTokenId,
  });

  // Handle selecting an AI recommended time
  const handleUseRecommendedTime = (time: PostingTimeResponse) => {
    const now = new Date();
    const currentDayOfWeek = now.getUTCDay();
    const currentHourUtc = now.getUTCHours();

    let daysUntil = time.dayOfWeek - currentDayOfWeek;

    if (daysUntil === 0) {
      if (currentHourUtc >= time.hourUtc) {
        daysUntil = 7;
      }
    } else if (daysUntil < 0) {
      daysUntil += 7;
    }

    const targetDate = new Date(now);
    targetDate.setUTCDate(targetDate.getUTCDate() + daysUntil);
    targetDate.setUTCHours(time.hourUtc, 0, 0, 0);

    const newPublishTime = formatDateForBackend(targetDate);

    updateMutation.mutate(buildAishaUpdateRequest(newPublishTime), {
      onSuccess: () => {
        onOpenChange(false);
        onRescheduleSuccess();
      },
    });
  };

  const handleReschedule = () => {
    if (!selectedDate || !selectedTime) return;

    const [hours, minutes] = selectedTime.split(":").map(Number);
    const combinedDateTime = new Date(selectedDate);
    combinedDateTime.setHours(hours);
    combinedDateTime.setMinutes(minutes);
    combinedDateTime.setSeconds(0);

    const newPublishTime = formatDateForBackend(combinedDateTime);

    updateMutation.mutate(buildAishaUpdateRequest(newPublishTime), {
      onSuccess: () => {
        onOpenChange(false);
        onRescheduleSuccess();
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "max-w-[calc(100%-1rem)] sm:max-w-132.25 rounded-2xl",
          "p-0 gap-0 overflow-hidden border-none",
          "max-h-[90vh] flex flex-col",
        )}
      >
        {/* Header */}
        <DialogHeader className="p-3.5 border-b border-border space-y-0.5 shrink-0">
          <DialogTitle className="text-lg font-semibold">Reschedule Post</DialogTitle>
          <DialogDescription className="text-xs font-medium text-muted-foreground">
            Choose a new date and time for &ldquo;{postName}&rdquo;
          </DialogDescription>
        </DialogHeader>

        {/* Body */}
        <div className="flex flex-col justify-between flex-1 p-4 space-y-3 overflow-y-auto">
          <div className="space-y-3">
            {/* AI optimal time toggle */}
            {hasAiData && (
              <div className="bg-background dark:bg-accent rounded-xl p-3 flex items-center justify-between">
                <div className="flex flex-col gap-0.5 flex-1">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-info" />
                    <span className="text-sm font-semibold">Let AI choose optimal time</span>
                  </div>
                  <p className="text-xs text-muted-foreground font-medium">
                    AI will analyze engagement patterns and suggest the best time.
                  </p>
                </div>
                <Switch checked={aiOptimalTime} onCheckedChange={handleAiToggle} />
              </div>
            )}

            {/* AI Recommended Times Section */}
            {aiOptimalTime && (
              <div className="bg-background dark:bg-accent rounded-xl p-3 space-y-2">
                <div className="flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-info" />
                  <span className="text-sm font-semibold text-primary">
                    Best Times Based on Past Posts, Reactions, Comments & Views
                  </span>
                </div>

                {isLoadingTimes && (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-5 w-5 animate-spin text-info" />
                    <span className="ml-2 text-sm text-muted-foreground">Analyzing engagement patterns...</span>
                  </div>
                )}

                {isTimesError && !isLoadingTimes && (
                  <p className="text-sm text-destructive py-2">Failed to fetch AI recommendations. Please try again.</p>
                )}

                {!isLoadingTimes && !isTimesError && postingTimes && postingTimes.length > 0 && (
                  <div className="space-y-2 max-h-[150px] overflow-y-auto">
                    {postingTimes.map((time) => (
                      <div
                        key={time.postingTimeId}
                        className="flex items-center justify-between bg-muted/50 dark:bg-muted rounded-lg p-2.5"
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium text-primary">
                            {formatRecommendedTime(time.dayOfWeek, time.hourUtc)}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {Math.round(time.confidence * 100)}% confidence
                          </span>
                        </div>
                        {!isScheduledTimeMatchingRecommendation(
                          ensureUtcTimestamp(schedule.whenToPublish),
                          time.dayOfWeek,
                          time.hourUtc,
                        ) ? (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs font-medium border-info/30 text-info hover:bg-info/10 cursor-pointer"
                            onClick={() => handleUseRecommendedTime(time)}
                          >
                            Use This
                          </Button>
                        ) : (
                          <span className="text-xs font-medium text-muted-foreground">Current</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Calendar */}
            <div className="bg-background dark:bg-accent rounded-2xl p-3">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                disabled={{ before: new Date() }}
                className="!bg-transparent [--cell-size:2.25rem]"
                classNames={{
                  root: "w-full",
                  week: "flex w-full mt-1",
                  today: "[&_button]:text-destructive [&_button]:font-bold data-[selected=true]:[&_button]:!text-white",
                  selected: "[&_button]:!text-white",
                }}
              />
            </div>

            {/* Time + New Schedule row */}
            <div className="flex gap-3">
              <div className="flex-1 bg-background dark:bg-accent rounded-xl p-2.5 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-semibold text-muted-foreground">Time</span>
                </div>
                <TimePicker12h value={selectedTime} onChange={setSelectedTime} />
              </div>

              <div className="flex-1 bg-background dark:bg-accent rounded-xl p-2.5 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] space-y-2">
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-semibold text-muted-foreground">New Schedule</span>
                </div>
                <p className="text-sm font-semibold">{scheduleSummary}</p>
              </div>
            </div>
          </div>

          {/* Past time warning */}
          {isPastDateTime && (
            <p className="text-xs font-medium text-destructive text-center">
              Selected time is in the past. Please choose a future time.
            </p>
          )}

          {/* Footer buttons */}
          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              className="flex-1 h-10 rounded-xl bg-background dark:bg-accent border-none text-sm font-semibold text-primary cursor-pointer"
              onClick={() => onOpenChange(false)}
              disabled={updateMutation.isLoading}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 h-10 rounded-xl gap-2 font-semibold text-sm border-none cursor-pointer"
              onClick={handleReschedule}
              disabled={updateMutation.isLoading || !selectedDate || isPastDateTime}
            >
              {updateMutation.isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CalendarClock className="h-4 w-4" />
              )}
              {updateMutation.isLoading ? "Rescheduling..." : "Reschedule Post"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
