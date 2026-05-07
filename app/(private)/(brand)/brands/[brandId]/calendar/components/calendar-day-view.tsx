"use client";

import { useState, useCallback, useRef, useMemo, useEffect } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  pointerWithin,
  useSensor,
  useSensors,
  PointerSensor,
} from "@dnd-kit/core";
import { restrictToFirstScrollableAncestor } from "@dnd-kit/modifiers";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import type { DayGroupedPosts } from "@/features/calendar/types";
import {
  CALENDAR_HOURS,
  DAY_VIEW_MINUTE_COLUMNS,
  formatHour,
  formatMinute,
} from "@/features/calendar/types";
import {
  formatDateKey,
  isToday,
  isCurrentTimeSlot,
  getMinuteSlot,
  isPastSlot,
} from "@/features/calendar/utils/calendar-helpers";
import { cn } from "@/lib/utils";
import { CalendarDaySlot } from "./calendar-day-slot";
import { CalendarPostCard } from "./calendar-post-card";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  usePostingTimes,
  useUpsertPostingTime,
  getRecommendedHoursForDay,
} from "@/features/posting-time";

interface CalendarDayViewProps {
  currentDate: Date;
  groupedPosts: DayGroupedPosts;
  schedules: AishaScheduler[] | undefined;
  onPostClick: (post: AishaScheduler) => void;
  onSlotClick: (date: Date, hour: number, minute: number) => void;
  onPostReschedule: (
    postId: number,
    newDate: Date,
    newHour: number,
    newMinute: number,
  ) => void;
  isFiltering?: boolean;
  isLoading?: boolean;
}

export function CalendarDayView({
  currentDate,
  groupedPosts,
  schedules,
  onPostClick,
  onSlotClick,
  onPostReschedule,
  isFiltering,
  isLoading,
}: CalendarDayViewProps) {
  const [activePostId, setActivePostId] = useState<number | null>(null);
  const [draggedPost, setDraggedPost] = useState<AishaScheduler | null>(null);
  const [draggedUserPageTokenId, setDraggedUserPageTokenId] = useState<
    number | null
  >(null);
  const [hasCalledUpsert, setHasCalledUpsert] = useState(false);

  const contentRef = useRef<HTMLDivElement>(null);

  const {
    data: postingTimes,
    isLoading: isLoadingTimes,
    refetch: refetchPostingTimes,
  } = usePostingTimes(
    draggedUserPageTokenId ?? 0,
    draggedUserPageTokenId !== null,
  );

  const upsertMutation = useUpsertPostingTime();

  const recommendedHours = useMemo(() => {
    if (!postingTimes || !currentDate) return [];
    return getRecommendedHoursForDay(currentDate.getDay(), postingTimes);
  }, [postingTimes, currentDate]);

  useEffect(() => {
    if (
      draggedUserPageTokenId &&
      !isLoadingTimes &&
      postingTimes?.length === 0 &&
      !hasCalledUpsert &&
      !upsertMutation.isPending
    ) {
      setHasCalledUpsert(true);
      upsertMutation
        .mutateAsync({ userPageTokenId: draggedUserPageTokenId })
        .then(() => refetchPostingTimes());
    }
  }, [
    draggedUserPageTokenId,
    isLoadingTimes,
    postingTimes,
    hasCalledUpsert,
    upsertMutation,
    refetchPostingTimes,
  ]);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setDraggedPost(null);
      setDraggedUserPageTokenId(null);

      if (!over) return;

      const postId = active.id as number;
      const dropTarget = over.id as string;

      const [dateStr, hourStr, minuteStr] = dropTarget.split("_");
      if (!dateStr || !hourStr || minuteStr === undefined) return;

      const newHour = parseInt(hourStr, 10);
      const newMinute = parseInt(minuteStr, 10);
      const [year, month, day] = dateStr.split("-").map(Number);
      const newDate = new Date(year, month - 1, day);

      if (isPastSlot(newDate, newHour, newMinute)) {
        toast.warning("Cannot reschedule to a past time");
        return;
      }

      const post = schedules?.find((s) => s.bentoSchedulerId === postId);
      if (!post) return;

      const currentPostDate = new Date(post.whenToPublish);
      const currentDateKey = formatDateKey(currentPostDate);
      const currentHour = currentPostDate.getHours();
      const currentMinute = getMinuteSlot(currentPostDate.getMinutes());

      if (
        currentDateKey === dateStr &&
        currentHour === newHour &&
        currentMinute === newMinute
      ) {
        return;
      }

      onPostReschedule(postId, newDate, newHour, newMinute);
    },
    [onPostReschedule, schedules],
  );

  const handleDragStart = useCallback(
    (event: { active: { id: string | number } }) => {
      const postId = event.active.id as number;
      const post = schedules?.find((s) => s.bentoSchedulerId === postId);
      setDraggedPost(post || null);
      setDraggedUserPageTokenId(post?.userPageTokenId ?? null);
      setHasCalledUpsert(false);
    },
    [schedules],
  );

  const handleBackgroundClick = useCallback(() => {
    setActivePostId(null);
  }, []);

  const hourHeight = 80;
  const isCurrentDay = isToday(currentDate);
  const dateKey = formatDateKey(currentDate);

  const timeColWidth = 96;
  const gridTemplateColumns = `${timeColWidth}px repeat(${DAY_VIEW_MINUTE_COLUMNS.length}, minmax(280px, 1fr))`;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 10,
      },
    }),
  );

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      collisionDetection={pointerWithin}
      modifiers={[restrictToFirstScrollableAncestor]}
    >
      <div
        className="w-full max-w-full h-full flex flex-col relative overflow-clip"
        onClick={handleBackgroundClick}
      >
        {isFiltering && (
          <div className="absolute inset-0 flex items-center justify-center z-50 backdrop-blur-[2px]">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>Loading...</span>
            </div>
          </div>
        )}

        <div
          ref={contentRef}
          className="flex-1 overflow-auto bg-[#F6F6F6] dark:bg-card"
        >
          {/* Sticky header row */}
          <div
            className="grid border-b border-black/10 dark:border-border sticky top-0 z-20 bg-white dark:bg-background min-w-fit"
            style={{ gridTemplateColumns }}
          >
            <div
              className={cn(
                "h-[63px] border-r border-b border-black/10 dark:border-border flex flex-col items-center justify-center sticky left-0 z-30",
                isCurrentDay
                  ? "bg-primary text-white"
                  : "bg-white dark:bg-background",
              )}
            >
              <span
                className={cn(
                  "text-base font-medium",
                  isCurrentDay
                    ? "text-white"
                    : "text-muted-foreground",
                )}
              >
                {format(currentDate, "EEE")}
              </span>
              <span className="text-base font-bold">
                {format(currentDate, "d")}
              </span>
            </div>

            {DAY_VIEW_MINUTE_COLUMNS.map((minute) => (
              <div
                key={minute}
                className="h-[63px] flex items-center justify-center border-r border-b border-black/10 dark:border-border"
              >
                <span className="text-base text-muted-foreground font-medium">
                  {formatMinute(minute)}
                </span>
              </div>
            ))}
          </div>

          {CALENDAR_HOURS.map((hour) => (
            <div
              key={hour}
              className="grid min-w-full"
              style={{
                gridTemplateColumns,
                minHeight: hourHeight,
              }}
            >
              <div className="flex items-start justify-center px-2 py-3 text-sm text-foreground border-b border-r border-black/10 dark:border-border bg-[#F6F6F6] dark:bg-background sticky left-0 z-10">
                <span>{formatHour(hour)}</span>
              </div>

              {DAY_VIEW_MINUTE_COLUMNS.map((minute) => {
                const slotPosts = groupedPosts[dateKey]?.[hour]?.[minute] || [];
                const isCurrentSlotNow =
                  isCurrentDay && isCurrentTimeSlot(hour, minute);

                return (
                  <CalendarDaySlot
                    key={`${hour}_${minute}`}
                    date={currentDate}
                    hour={hour}
                    minute={minute}
                    posts={slotPosts}
                    activePostId={activePostId}
                    isCurrentSlot={isCurrentSlotNow}
                    isLoading={isLoading}
                    onPostClick={(post) => {
                      setActivePostId(post.bentoSchedulerId);
                      onPostClick(post);
                    }}
                    onSlotClick={onSlotClick}
                    recommendedHours={recommendedHours}
                    isDragging={!!draggedPost}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <DragOverlay>
        {draggedPost ? (
          <div className="opacity-90">
            <CalendarPostCard
              post={draggedPost}
              isActive={false}
              onClick={() => {}}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
