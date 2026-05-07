"use client";

import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { restrictToFirstScrollableAncestor } from "@dnd-kit/modifiers";
import { Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import type { GroupedPosts } from "@/features/calendar/types";
import { CALENDAR_HOURS, formatHour } from "@/features/calendar/types";
import { formatDateKey, formatDayHeader, isPastSlot, isToday } from "@/features/calendar/utils/calendar-helpers";
import { usePostingTimes, useUpsertPostingTime } from "@/features/posting-time";
import { cn } from "@/lib/utils";
import { CalendarHourSlot } from "./calendar-hour-slot";
import { CalendarPostCard } from "./calendar-post-card";

interface CalendarWeekViewProps {
  weekDays: Date[];
  groupedPosts: GroupedPosts;
  schedules: AishaScheduler[] | undefined;
  onPostClick: (post: AishaScheduler) => void;
  onSlotClick: (date: Date, hour: number) => void;
  onPostReschedule: (postId: number, newDate: Date, newHour: number) => void;
  onDayNavigate?: (date: Date) => void;
  isFiltering?: boolean;
  fullHeight?: boolean;
  isLoading?: boolean;
  loadedUpToDate: Date | null;
  isFullyLoaded: boolean;
}

export function CalendarWeekView({
  weekDays,
  groupedPosts,
  schedules,
  onPostClick,
  onSlotClick,
  onPostReschedule,
  onDayNavigate,
  isFiltering,
  isLoading,
  loadedUpToDate,
  isFullyLoaded,
}: CalendarWeekViewProps) {
  const [activePostId, setActivePostId] = useState<number | null>(null);
  const [draggedPost, setDraggedPost] = useState<AishaScheduler | null>(null);
  const [draggedUserPageTokenId, setDraggedUserPageTokenId] = useState<number | null>(null);
  const [hasCalledUpsert, setHasCalledUpsert] = useState(false);

  const headerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const {
    data: postingTimes,
    isLoading: isLoadingTimes,
    refetch: refetchPostingTimes,
  } = usePostingTimes(draggedUserPageTokenId ?? 0, draggedUserPageTokenId !== null);

  const upsertMutation = useUpsertPostingTime();

  useEffect(() => {
    if (
      draggedUserPageTokenId &&
      !isLoadingTimes &&
      postingTimes?.length === 0 &&
      !hasCalledUpsert &&
      !upsertMutation.isPending
    ) {
      setHasCalledUpsert(true);
      upsertMutation.mutateAsync({ userPageTokenId: draggedUserPageTokenId }).then(() => refetchPostingTimes());
    }
  }, [draggedUserPageTokenId, isLoadingTimes, postingTimes, hasCalledUpsert, upsertMutation, refetchPostingTimes]);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setDraggedPost(null);
      setDraggedUserPageTokenId(null);

      if (!over) return;

      const postId = active.id as number;
      const dropTarget = over.id as string;

      const [dateStr, hourStr] = dropTarget.split("_");
      if (!dateStr || !hourStr) return;

      const newHour = parseInt(hourStr, 10);
      const [year, month, day] = dateStr.split("-").map(Number);
      const newDate = new Date(year, month - 1, day);

      if (isPastSlot(newDate, newHour)) {
        toast.warning("Cannot reschedule to a past time");
        return;
      }

      const post = schedules?.find((s) => s.bentoSchedulerId === postId);
      if (!post) return;

      const currentDate = new Date(post.whenToPublish);
      const currentDateKey = formatDateKey(currentDate);
      const currentHour = currentDate.getHours();

      if (currentDateKey === dateStr && currentHour === newHour) {
        return;
      }

      onPostReschedule(postId, newDate, newHour);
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
      <div className="w-full max-w-full h-full flex flex-col relative overflow-clip" onClick={handleBackgroundClick}>
        {isFiltering && (
          <div className="absolute inset-0 flex items-center justify-center z-50 backdrop-blur-[2px]">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>Loading...</span>
            </div>
          </div>
        )}

        <div ref={contentRef} className="flex-1 overflow-auto bg-[#F6F6F6] dark:bg-card">
          {/* Sticky header row */}
          <div
            ref={headerRef}
            className="grid grid-cols-[60px_repeat(7,minmax(280px,1fr))] xl:grid-cols-[96px_repeat(7,minmax(280px,1fr))] border-b border-black/10 dark:border-border sticky top-0 z-20 bg-white dark:bg-background min-w-fit"
          >
            <div className="h-[63px] border-r border-b border-black/10 dark:border-border bg-white dark:bg-background sticky left-0 z-30 flex items-center justify-center">
              <span className="text-sm xl:text-base font-medium text-muted-foreground">Time</span>
            </div>

            {weekDays.map((day) => {
              const { day: dayName, date: dateNum } = formatDayHeader(day);
              const isCurrentDay = isToday(day);
              return (
                <div
                  key={day.toISOString()}
                  className="h-[63px] flex items-center justify-center border-r border-b border-black/10 dark:border-border px-1 xl:px-2.5"
                >
                  <div className="flex items-baseline gap-1 text-sm xl:text-base">
                    <span className="text-[#44444a] dark:text-muted-foreground font-normal">{dayName}</span>
                    <span
                      className={cn(
                        "text-[#252528] dark:text-foreground font-medium",
                        isCurrentDay &&
                          "text-white bg-primary rounded-full w-5 h-5 xl:w-6 xl:h-6 flex items-center justify-center text-xs xl:text-sm",
                      )}
                    >
                      {dateNum}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {CALENDAR_HOURS.map((hour) => (
            <div
              key={hour}
              className="grid grid-cols-[60px_repeat(7,minmax(280px,1fr))] xl:grid-cols-[96px_repeat(7,minmax(280px,1fr))] min-w-fit"
            >
              <div className="flex items-start justify-center px-2 py-3 text-sm text-foreground border-t border-b border-r border-black/5 dark:border-border/50 bg-[#F6F6F6] dark:bg-background sticky left-0 z-10">
                <span>{formatHour(hour)}</span>
              </div>

              {weekDays.map((day) => {
                const dateKey = formatDateKey(day);
                const hourPosts = groupedPosts[dateKey]?.[hour] || [];

                // Show skeleton for days beyond the last loaded date
                const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
                const isDayLoading =
                  !isFullyLoaded && (isLoading || (loadedUpToDate !== null && dayStart > loadedUpToDate));

                return (
                  <CalendarHourSlot
                    key={`${day.toISOString()}_${hour}`}
                    date={day}
                    hour={hour}
                    posts={hourPosts}
                    activePostId={activePostId}
                    onPostClick={(post) => {
                      setActivePostId(post.bentoSchedulerId);
                      onPostClick(post);
                    }}
                    onSlotClick={onSlotClick}
                    postingTimes={postingTimes}
                    isDragging={!!draggedPost}
                    isLoading={isDayLoading}
                    onDayNavigate={onDayNavigate}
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
            <CalendarPostCard post={draggedPost} isActive={false} onClick={() => {}} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
