"use client";

import { useDroppable } from "@dnd-kit/core";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { EMPTY_SLOT_MIN_HEIGHT } from "@/features/calendar/types";
import { formatDateKey } from "@/features/calendar/utils/calendar-helpers";
import { cn } from "@/lib/utils";
import { CalendarPostCard } from "./calendar-post-card";
import { CalendarPostCardSkeleton } from "./calendar-post-card-skeleton";

interface CalendarMonthDayCellProps {
  date: Date;
  posts: AishaScheduler[];
  isCurrentMonth: boolean;
  isToday: boolean;
  isCurrentWeek: boolean;
  onPostClick: (post: AishaScheduler) => void;
  isDragging?: boolean;
  isLoading?: boolean;
  onDayNavigate?: (date: Date) => void;
}

export function CalendarMonthDayCell({
  date,
  posts,
  isCurrentMonth,
  isToday,
  isCurrentWeek,
  onPostClick,
  isDragging,
  isLoading,
  onDayNavigate,
}: CalendarMonthDayCellProps) {
  const [expanded, setExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [animHeight, setAnimHeight] = useState<number | "auto">("auto");
  const isCollapsing = typeof animHeight === "number";
  const COLLAPSED_HEIGHT = 280;

  const handleCollapse = useCallback(() => {
    const currentHeight = containerRef.current?.scrollHeight;
    if (!currentHeight) {
      setExpanded(false);
      return;
    }
    setAnimHeight(currentHeight);
    requestAnimationFrame(() => {
      setAnimHeight(COLLAPSED_HEIGHT);
      setExpanded(false);
    });
  }, []);

  const dateKey = formatDateKey(date);
  // Month view checks at day level (hour 23:59 — if the entire day has passed)
  const isPast = useMemo(() => {
    const now = new Date();
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    return endOfDay < now;
  }, [date]);

  const { setNodeRef, isOver } = useDroppable({
    id: dateKey,
    disabled: isDragging && isPast,
  });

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
      const sortA = indexA === -1 ? Infinity : indexA;
      const sortB = indexB === -1 ? Infinity : indexB;
      return sortA - sortB;
    });
  }, [posts, orderedIds]);

  const dayNumber = date.getDate();

  const maxVisible = 3;
  const visiblePosts = expanded ? orderedPosts : orderedPosts.slice(0, maxVisible);
  const remainingCount = posts.length - maxVisible;

  const handleCardClick = (post: AishaScheduler) => {
    const postId = post.bentoSchedulerId;
    setOrderedIds(() => {
      const visibleIds = orderedPosts.slice(0, maxVisible).map((p) => p.bentoSchedulerId);
      const restIds = orderedPosts.slice(maxVisible).map((p) => p.bentoSchedulerId);
      const isFront = visibleIds[visibleIds.length - 1] === postId;
      if (isFront) {
        return [postId, ...visibleIds.filter((id) => id !== postId), ...restIds];
      }
      return [...visibleIds.filter((id) => id !== postId), postId, ...restIds];
    });
    onPostClick(post);
  };

  const stackOffset = 52;

  return (
    <motion.div
      ref={(node) => {
        setNodeRef(node);
        (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }}
      animate={{ height: animHeight }}
      transition={isCollapsing ? { duration: 0.35, ease: [0.4, 0, 0.2, 1] } : { duration: 0 }}
      onAnimationComplete={() => {
        if (isCollapsing) setAnimHeight("auto");
      }}
      className={cn(
        "p-2 lg:p-2.5 border-b border-r border-black/10 dark:border-border flex flex-col transition-colors",
        "overflow-visible",
        isCurrentWeek && "bg-card/50",
        !isCurrentMonth && "",
        isDragging && isPast && "opacity-50 cursor-not-allowed bg-muted/40",
        isOver && "bg-primary/10 ring-2 ring-primary/30 ring-inset",
      )}
      style={{ minHeight: isCollapsing ? undefined : posts.length > 0 ? COLLAPSED_HEIGHT : EMPTY_SLOT_MIN_HEIGHT }}
    >
      <div className="flex items-center justify-start mb-2">
        <span
          className={cn(
            "text-sm font-medium w-7 h-7 flex items-center justify-center",
            isToday && "bg-primary text-white rounded-full",
            !isCurrentMonth && "text-muted-foreground",
          )}
        >
          {dayNumber}
        </span>
      </div>

      {isLoading ? (
        <div className="flex-1 space-y-2">
          <CalendarPostCardSkeleton showThumbnail={false} />
        </div>
      ) : (
        <>
          {visiblePosts.length > 0 && (
            <motion.div
              className="relative flex-1"
              animate={{
                paddingTop: visiblePosts.length > 1 ? (visiblePosts.length - 1) * stackOffset : 0,
              }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            >
              <AnimatePresence initial={false}>
                {visiblePosts.map((post, index) => {
                  const isLast = index === visiblePosts.length - 1;
                  const isNewlyRevealed = expanded && index >= maxVisible;

                  return (
                    <motion.div
                      key={post.bentoSchedulerId}
                      layout
                      initial={isNewlyRevealed ? { opacity: 0, scale: 0.92 } : false}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        top: isLast ? 0 : index * stackOffset,
                      }}
                      exit={{
                        opacity: 0,
                        scale: 0.92,
                        transition: {
                          duration: 0.3,
                          delay: (orderedPosts.length - 1 - index) * 0.06,
                          ease: [0.4, 0, 0.2, 1],
                        },
                      }}
                      transition={{
                        duration: 0.3,
                        delay: isNewlyRevealed ? (index - maxVisible) * 0.06 : 0,
                        ease: [0.4, 0, 0.2, 1],
                        layout: {
                          duration: 0.35,
                          ease: [0.4, 0, 0.2, 1],
                        },
                      }}
                      className={cn(isLast ? "relative" : "absolute left-0 right-0")}
                      style={{
                        top: isLast ? undefined : index * stackOffset,
                        zIndex: index + 1,
                      }}
                    >
                      <CalendarPostCard
                        post={post}
                        isActive={false}
                        isStacked={index > 0}
                        onClick={() => handleCardClick(post)}
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}

          <div className="flex items-center gap-1 mt-2 relative z-10">
            <AnimatePresence mode="wait">
              {remainingCount > 0 && !expanded && (
                <motion.button
                  key="show-more"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setExpanded(true)}
                  className="text-xs text-primary hover:text-primary/80 font-medium px-2 py-1 hover:bg-primary/5 rounded transition-colors cursor-pointer"
                >
                  +{remainingCount} more
                </motion.button>
              )}

              {expanded && posts.length > maxVisible && (
                <motion.button
                  key="show-less"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => handleCollapse()}
                  className="text-xs text-primary hover:text-primary/80 font-medium px-2 py-1 hover:bg-primary/5 rounded transition-colors cursor-pointer"
                >
                  Show less
                </motion.button>
              )}
            </AnimatePresence>

            {onDayNavigate && orderedPosts.length > 1 && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.1 }}
                onClick={() => onDayNavigate(date)}
                className="text-xs text-muted-foreground hover:text-foreground font-medium px-2 py-1 hover:bg-muted/50 rounded transition-colors cursor-pointer flex items-center gap-1 ml-auto"
              >
                View posts for this day
                <ArrowRight className="h-3 w-3" />
              </motion.button>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
}
