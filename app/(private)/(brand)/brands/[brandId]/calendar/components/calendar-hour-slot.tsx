"use client";

import { useDroppable } from "@dnd-kit/core";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { EMPTY_SLOT_MIN_HEIGHT } from "@/features/calendar/types";
import { formatDateKey, isPastSlot } from "@/features/calendar/utils/calendar-helpers";
import type { PostingTimeResponse } from "@/features/posting-time";
import { isSlotRecommended } from "@/features/posting-time";
import { cn } from "@/lib/utils";
import { CalendarPostCard } from "./calendar-post-card";
import { CalendarPostCardSkeleton } from "./calendar-post-card-skeleton";

// Fixed height for hour slots to prevent layout shift.
// Based on 3 stacked cards: 2 * stackOffset(52) + full card (~280px) + padding + button row.
const SLOT_FIXED_HEIGHT = 420;

interface CalendarHourSlotProps {
  date: Date;
  hour: number;
  posts: AishaScheduler[];
  activePostId: number | null;
  onPostClick: (post: AishaScheduler) => void;
  onSlotClick: (date: Date, hour: number) => void;
  postingTimes?: PostingTimeResponse[];
  isDragging?: boolean;
  isLoading?: boolean;
  onDayNavigate?: (date: Date) => void;
}

export function CalendarHourSlot({
  date,
  hour,
  posts,
  activePostId,
  onPostClick,
  onSlotClick,
  postingTimes,
  isDragging,
  isLoading,
  onDayNavigate,
}: CalendarHourSlotProps) {
  // Check if this slot matches any AI recommended posting time
  const isRecommended = useMemo(() => {
    return isSlotRecommended(date.getDay(), hour, postingTimes || []);
  }, [postingTimes, date, hour]);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const isPast = useMemo(() => isPastSlot(date, hour), [date, hour, now]);

  const [expanded, setExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [animHeight, setAnimHeight] = useState<number | "auto">("auto");
  const isCollapsing = typeof animHeight === "number";

  const handleCollapse = useCallback(() => {
    const currentHeight = containerRef.current?.scrollHeight;
    if (!currentHeight) {
      setExpanded(false);
      return;
    }
    setAnimHeight(currentHeight);
    requestAnimationFrame(() => {
      setAnimHeight(SLOT_FIXED_HEIGHT);
      setExpanded(false);
    });
  }, []);

  // Track the order of post IDs - clicked card moves to end (full visibility)
  const [orderedIds, setOrderedIds] = useState<number[]>([]);

  // Sync ordered IDs when posts change
  useEffect(() => {
    const postIds = posts.map((p) => p.bentoSchedulerId);
    setOrderedIds((prev) => {
      const existing = prev.filter((id) => postIds.includes(id));
      const newIds = postIds.filter((id) => !prev.includes(id));
      return [...existing, ...newIds];
    });
  }, [posts]);

  // Reorder posts based on orderedIds
  const orderedPosts = useMemo(() => {
    return [...posts].sort((a, b) => {
      const indexA = orderedIds.indexOf(a.bentoSchedulerId);
      const indexB = orderedIds.indexOf(b.bentoSchedulerId);
      const sortA = indexA === -1 ? Infinity : indexA;
      const sortB = indexB === -1 ? Infinity : indexB;
      return sortA - sortB;
    });
  }, [posts, orderedIds]);

  // Droppable zone for drag-and-drop — disabled for past slots
  const droppableId = `${formatDateKey(date)}_${hour}`;
  const { setNodeRef, isOver } = useDroppable({
    id: droppableId,
    disabled: isPast,
  });

  const handleSlotClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onSlotClick(date, hour);
    }
  };

  // Handle card click - cycle the stack
  const handleCardClick = (post: AishaScheduler) => {
    const postId = post.bentoSchedulerId;
    setOrderedIds(() => {
      const visibleIds = orderedPosts.slice(0, maxVisible).map((p) => p.bentoSchedulerId);
      const restIds = orderedPosts.slice(maxVisible).map((p) => p.bentoSchedulerId);
      const isFront = visibleIds[visibleIds.length - 1] === postId;
      if (isFront) {
        // Front card clicked — rotate to back so next card becomes front
        return [postId, ...visibleIds.filter((id) => id !== postId), ...restIds];
      }
      // Non-front card clicked — bring to front
      return [...visibleIds.filter((id) => id !== postId), postId, ...restIds];
    });
    onPostClick(post);
  };

  const stackOffset = 52;
  const maxVisible = 3;
  const visiblePosts = expanded ? orderedPosts : orderedPosts.slice(0, maxVisible);
  const remainingCount = orderedPosts.length - maxVisible;

  return (
    <motion.div
      ref={(node) => {
        setNodeRef(node);
        (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }}
      onClick={handleSlotClick}
      animate={{ height: animHeight }}
      transition={isCollapsing ? { duration: 0.35, ease: [0.4, 0, 0.2, 1] } : { duration: 0 }}
      onAnimationComplete={() => {
        if (isCollapsing) setAnimHeight("auto");
      }}
      className={cn(
        "border-t border-b border-r border-black/5 dark:border-border/50 p-2.5 transition-colors cursor-pointer relative",
        "overflow-visible",
        "hover:bg-muted/30",
        isOver && "bg-primary/10 border-primary",
        isDragging && isPast && "opacity-50 cursor-not-allowed bg-muted/40",
        isDragging &&
          isRecommended &&
          !isOver &&
          !isPast &&
          "bg-gradient-to-br from-info/25 via-primary/15 to-info/25 border-info/50 ring-2 ring-info/40 animate-pulse",
      )}
      style={{ minHeight: isCollapsing ? undefined : posts.length > 0 ? SLOT_FIXED_HEIGHT : EMPTY_SLOT_MIN_HEIGHT }}
    >
      {isLoading ? (
        <CalendarPostCardSkeleton showThumbnail={true} stacked />
      ) : (
        <>
          {isDragging && isRecommended && !isOver && orderedPosts.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-xs font-medium text-info/80 bg-white/60 dark:bg-background/60 px-2 py-1 rounded-md backdrop-blur-sm">
                Best posting time
              </span>
            </div>
          )}

          {visiblePosts.length > 0 && (
            <motion.div
              className="relative"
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
                        isActive={activePostId === post.bentoSchedulerId}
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
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpanded(true);
                  }}
                  className="text-xs text-primary hover:text-primary/80 font-medium px-2 py-1 hover:bg-primary/5 rounded transition-colors cursor-pointer"
                >
                  +{remainingCount} more
                </motion.button>
              )}

              {expanded && orderedPosts.length > maxVisible && (
                <motion.button
                  key="show-less"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCollapse();
                  }}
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
                onClick={(e) => {
                  e.stopPropagation();
                  onDayNavigate(date);
                }}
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
