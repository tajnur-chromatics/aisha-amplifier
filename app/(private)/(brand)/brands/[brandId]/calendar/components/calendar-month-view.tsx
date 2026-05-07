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
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { getPostsForDate } from "@/features/calendar/hooks/use-grouped-posts";
import type { GroupedPosts } from "@/features/calendar/types";
import { EMPTY_SLOT_MIN_HEIGHT, WEEK_DAYS } from "@/features/calendar/types";
import {
  formatDateKey,
  getCalendarGridDays,
  isCurrentWeek,
  isPastSlot,
  isToday,
} from "@/features/calendar/utils/calendar-helpers";
import { CalendarMonthDayCell } from "./calendar-month-day-cell";
import { CalendarPostCard } from "./calendar-post-card";

interface CalendarMonthViewProps {
  currentDate: Date;
  groupedPosts: GroupedPosts;
  schedules: AishaScheduler[] | undefined;
  isFiltering?: boolean;
  isLoading?: boolean;
  onPostClick: (post: AishaScheduler) => void;
  onPostReschedule: (postId: number, newDate: Date, newHour: number) => void;
  onDayNavigate?: (date: Date) => void;
  loadedUpToDate: Date | null;
  isFullyLoaded: boolean;
}

export function CalendarMonthView({
  currentDate,
  groupedPosts,
  schedules,
  isFiltering,
  isLoading,
  onPostClick,
  onPostReschedule,
  onDayNavigate,
  loadedUpToDate,
  isFullyLoaded,
}: CalendarMonthViewProps) {
  const [draggedPost, setDraggedPost] = useState<AishaScheduler | null>(null);

  const gridDays = useMemo(() => getCalendarGridDays(currentDate), [currentDate]);

  const rowCount = Math.ceil(gridDays.length / 7);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setDraggedPost(null);

      if (!over) return;

      const postId = active.id as number;
      const dropTarget = over.id as string;

      const [year, month, day] = dropTarget.split("-").map(Number);
      if (!year || !month || !day) return;

      const newDate = new Date(year, month - 1, day);

      const post = schedules?.find((s) => s.bentoSchedulerId === postId);
      if (!post) return;

      const currentDate = new Date(post.whenToPublish);
      const currentDateKey = formatDateKey(currentDate);
      const currentHour = currentDate.getHours();

      if (isPastSlot(newDate, currentHour)) {
        toast.warning("Cannot reschedule to a past date or time");
        return;
      }

      if (currentDateKey === dropTarget) {
        return;
      }

      onPostReschedule(postId, newDate, currentHour);
    },
    [onPostReschedule, schedules],
  );

  const handleDragStart = useCallback(
    (event: { active: { id: string | number } }) => {
      const postId = event.active.id as number;
      const post = schedules?.find((s) => s.bentoSchedulerId === postId);
      setDraggedPost(post || null);
    },
    [schedules],
  );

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
      <div className="w-full h-full flex flex-col overflow-clip relative">
        {isFiltering && (
          <div className="absolute inset-0 flex items-center justify-center z-50 backdrop-blur-[2px]">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>Loading...</span>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-auto bg-[#F6F6F6] dark:bg-card">
          <div className="grid grid-cols-[repeat(7,minmax(280px,1fr))] xl:grid-cols-[repeat(7,minmax(280px,1fr))] sticky top-0 z-20 min-w-fit">
            {WEEK_DAYS.map((day) => (
              <div
                key={day}
                className="py-3 bg-white dark:bg-background text-center text-sm xl:text-base font-medium text-muted-foreground border-b border-r border-black/10 dark:border-border last:border-r-0"
              >
                {day}
              </div>
            ))}
          </div>

          <div
            className="grid grid-cols-[repeat(7,minmax(280px,1fr))] xl:grid-cols-[repeat(7,minmax(280px,1fr))] min-w-fit"
            style={{
              gridTemplateRows: `repeat(${rowCount}, minmax(${EMPTY_SLOT_MIN_HEIGHT}px, auto))`,
            }}
          >
            {gridDays.map(({ date, isCurrentMonth }) => {
              const posts = getPostsForDate(groupedPosts, date);
              const isTodayDate = isToday(date);
              const isInCurrentWeek = isCurrentWeek(date);

              // Show skeleton for days beyond the last loaded date
              const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
              const isDayLoading =
                !isFullyLoaded && (isLoading || (loadedUpToDate !== null && dayStart > loadedUpToDate));

              return (
                <CalendarMonthDayCell
                  key={formatDateKey(date)}
                  date={date}
                  posts={posts}
                  isCurrentMonth={isCurrentMonth}
                  isToday={isTodayDate}
                  isCurrentWeek={isInCurrentWeek}
                  onPostClick={onPostClick}
                  isDragging={!!draggedPost}
                  isLoading={isDayLoading}
                  onDayNavigate={onDayNavigate}
                />
              );
            })}
          </div>
        </div>
      </div>

      <DragOverlay>
        {draggedPost ? (
          <div className="opacity-90 w-[240px]">
            <CalendarPostCard post={draggedPost} isActive={false} onClick={() => {}} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
