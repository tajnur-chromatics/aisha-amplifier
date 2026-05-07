"use client";

import { useState, useEffect, useMemo } from "react";
import { useDroppable } from "@dnd-kit/core";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { CalendarPostCard } from "./calendar-post-card";
import { CalendarPostCardSkeleton } from "./calendar-post-card-skeleton";
import { cn } from "@/lib/utils";
import { formatDateKey, isPastSlot } from "@/features/calendar/utils/calendar-helpers";

interface CalendarDaySlotProps {
  date: Date;
  hour: number;
  minute: number;
  posts: AishaScheduler[];
  activePostId: number | null;
  isCurrentSlot: boolean;
  onPostClick: (post: AishaScheduler) => void;
  onSlotClick: (date: Date, hour: number, minute: number) => void;
  recommendedHours?: number[];
  isDragging?: boolean;
  isLoading?: boolean;
}

export function CalendarDaySlot({
  date,
  hour,
  minute,
  posts,
  activePostId,
  isCurrentSlot,
  onPostClick,
  onSlotClick,
  recommendedHours,
  isDragging,
  isLoading,
}: CalendarDaySlotProps) {
  const isRecommended = recommendedHours?.includes(hour) ?? false;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const isPast = useMemo(() => isPastSlot(date, hour, minute), [date, hour, minute, now]);

  const [orderedIds, setOrderedIds] = useState<number[]>([]);

  useEffect(() => {
    const postIds = posts.map((p) => p.bentoSchedulerId);
    setOrderedIds((prev) => {
      const existing = prev.filter((id) => postIds.includes(id));
      const newIds = postIds.filter((id) => !prev.includes(id));
      return [...existing, ...newIds];
    });
  }, [posts]);

  const orderedPosts = useMemo(() => {
    return [...posts].sort((a, b) => {
      const indexA = orderedIds.indexOf(a.bentoSchedulerId);
      const indexB = orderedIds.indexOf(b.bentoSchedulerId);
      return indexA - indexB;
    });
  }, [posts, orderedIds]);

  const droppableId = `${formatDateKey(date)}_${hour}_${minute}`;
  const { setNodeRef, isOver } = useDroppable({
    id: droppableId,
    disabled: isPast,
  });

  const handleSlotClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onSlotClick(date, hour, minute);
    }
  };

  const handleCardClick = (post: AishaScheduler) => {
    const postId = post.bentoSchedulerId;
    setOrderedIds((prev) => {
      const withoutClicked = prev.filter((id) => id !== postId);
      return [...withoutClicked, postId];
    });
    onPostClick(post);
  };

  const stackOffset = 52;

  return (
    <div
      ref={setNodeRef}
      onClick={handleSlotClick}
      className={cn(
        "border-b border-r border-black/10 dark:border-border p-2.5 transition-colors cursor-pointer min-h-[80px] relative",
        "hover:bg-muted/30",
        isOver && "bg-primary/10 border-primary",
        isDragging &&
          isPast &&
          "opacity-50 cursor-not-allowed bg-muted/40",
        isDragging &&
          isRecommended &&
          !isOver &&
          !isPast &&
          "bg-gradient-to-br from-info/25 via-primary/15 to-info/25 border-info/50 ring-2 ring-info/40 animate-pulse",
        isCurrentSlot &&
          !isDragging &&
          "bg-primary/5 ring-1 ring-inset ring-primary/30",
      )}
    >
      {isLoading ? (
        <CalendarPostCardSkeleton showThumbnail={false} />
      ) : (
        <>
          {isDragging && isRecommended && !isOver && orderedPosts.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-xs font-medium text-info/80 bg-white/60 dark:bg-background/60 px-2 py-1 rounded-md backdrop-blur-sm">
            Best posting time
          </span>
        </div>
      )}

      {orderedPosts.length > 0 && (
        <div
          className="relative"
          style={{
            paddingTop:
              orderedPosts.length > 1
                ? (orderedPosts.length - 1) * stackOffset
                : 0,
          }}
        >
          {orderedPosts.map((post, index) => {
            const isLast = index === orderedPosts.length - 1;

            return (
              <div
                key={post.bentoSchedulerId}
                className={cn(
                  isLast ? "relative" : "absolute left-0 right-0",
                  "transition-all duration-200",
                )}
                style={{
                  top: isLast ? undefined : index * stackOffset,
                  zIndex: index + 1,
                }}
              >
                <CalendarPostCard
                  post={post}
                  isActive={activePostId === post.bentoSchedulerId}
                  isStacked={index > 0}
                  onClick={() => handleCardClick(post)}
                />
              </div>
            );
          })}
        </div>
          )}
        </>
      )}
    </div>
  );
}
