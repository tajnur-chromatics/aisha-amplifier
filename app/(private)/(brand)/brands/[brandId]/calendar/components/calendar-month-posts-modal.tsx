"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { format } from "date-fns";
import { CalendarPostCard } from "./calendar-post-card";

interface CalendarMonthPostsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: Date;
  posts: AishaScheduler[];
  onPostClick: (post: AishaScheduler) => void;
}

export function CalendarMonthPostsModal({
  open,
  onOpenChange,
  date,
  posts,
  onPostClick,
}: CalendarMonthPostsModalProps) {
  const dateTitle = format(date, "EEEE, MMM d");

  const handlePostClick = (post: AishaScheduler) => {
    onOpenChange(false);
    onPostClick(post);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>{dateTitle}</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] px-6 pb-6">
          <div className="flex flex-col gap-3">
            {posts.map((post) => (
              <CalendarPostCard
                key={post.bentoSchedulerId}
                post={post}
                isActive={false}
                onClick={() => handlePostClick(post)}
              />
            ))}

            {posts.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No posts scheduled for this day
              </p>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
