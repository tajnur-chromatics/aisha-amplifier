"use client";

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { ensureUtcTimestamp } from "@/utils/date";
import { format, isSameDay } from "date-fns";
import { useMemo } from "react";
import { X } from "lucide-react";
import { CalendarMobilePostItem } from "./calendar-mobile-post-item";

interface CalendarMobileMonthSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: Date | null;
  schedules: AishaScheduler[] | undefined;
  onPostClick: (post: AishaScheduler) => void;
}

export function CalendarMobileMonthSheet({
  open,
  onOpenChange,
  date,
  schedules,
  onPostClick,
}: CalendarMobileMonthSheetProps) {
  const dayPosts = useMemo(() => {
    if (!date || !schedules) return [];
    return schedules
      .filter((s) => {
        const postDate = new Date(ensureUtcTimestamp(s.whenToPublish));
        return isSameDay(postDate, date);
      })
      .sort((a, b) => {
        const dateA = new Date(ensureUtcTimestamp(a.whenToPublish)).getTime();
        const dateB = new Date(ensureUtcTimestamp(b.whenToPublish)).getTime();
        return dateA - dateB;
      });
  }, [date, schedules]);

  const dateLabel = date ? format(date, "EEEE, MMM d") : "";
  const postCount = dayPosts.length;

  return (
    <>
      {/* Blur overlay — sits behind the drawer, above normal content */}
      {open && (
        <div
          className="fixed inset-0 z-40 backdrop-blur-[2px] pointer-events-none"
          aria-hidden="true"
        />
      )}

      <Drawer open={open} onOpenChange={onOpenChange}>
        {/*
         * Inline style forces border-radius to beat the base component's
         * data-[vaul-drawer-direction=bottom]:rounded-t-lg specificity.
         *
         * We also hide the default drag handle via [&>div:first-child]
         * and render our own slimmer one.
         */}
        <DrawerContent
          className="focus:outline-none [&>div:first-child]:hidden"
          style={{
            minHeight: "60vh",
            maxHeight: "75vh",
            borderTopLeftRadius: "2rem",
            borderTopRightRadius: "2rem",
          }}
        >
          {/* Custom drag handle — slimmer, matching design */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-12 h-1.5 rounded-full bg-muted-foreground/25" />
          </div>

          {/* Header: Title + Close button */}
          <DrawerHeader className="border-b border-border px-6 py-4 flex flex-row items-center justify-between">
            <div className="text-left">
              <DrawerTitle className="text-xl font-bold text-foreground">
                {dateLabel}
              </DrawerTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {postCount} {postCount === 1 ? "post" : "posts"} scheduled
              </p>
            </div>
            <button
              onClick={() => onOpenChange(false)} aria-label="Close"
              className="w-8 h-8 flex items-center justify-center rounded-full bg-muted hover:bg-muted/80 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </DrawerHeader>

          {/* Post list */}
          <div className="overflow-y-auto flex-1 p-4 space-y-3 pb-8">
            {dayPosts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-sm text-muted-foreground">
                  No posts for this day
                </p>
              </div>
            ) : (
              dayPosts.map((post) => (
                <CalendarMobilePostItem
                  key={post.bentoSchedulerId}
                  post={post}
                  onClick={() => {
                    onPostClick(post);
                    onOpenChange(false);
                  }}
                />
              ))
            )}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}