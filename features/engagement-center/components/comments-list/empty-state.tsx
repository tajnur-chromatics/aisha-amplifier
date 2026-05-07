"use client";

import { MessageCircle, PartyPopper } from "lucide-react";
import type { StatusFilter } from "@/features/engagement-center/types/aisha-comment-types";

interface EmptyStateProps {
  isError?: boolean;
  statusFilter?: StatusFilter | null;
  hasActiveFilters?: boolean;
}

export function EmptyState({ isError, statusFilter, hasActiveFilters }: EmptyStateProps) {
  if (isError) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Failed to load comments. Please try again.</p>
      </div>
    );
  }

  const isUnreadDefault = statusFilter === "Unread" && !hasActiveFilters;
  const isAllDefault = statusFilter === null && !hasActiveFilters;

  return (
    <div
      className="flex flex-col items-center justify-center flex-1 text-center py-12 px-6"
      data-testid="comments-empty-state"
    >
      {isUnreadDefault ? (
        <div className="flex flex-col items-center gap-2" data-testid="comments-empty-all-caught-up">
          <PartyPopper className="h-10 w-10 text-muted-foreground" />
          <p className="text-muted-foreground font-medium">All caught up!</p>
          <p className="text-sm text-muted-foreground/70">You have no new comments waiting for your attention.</p>
        </div>
      ) : isAllDefault ? (
        <div className="flex flex-col items-center gap-2" data-testid="comments-empty-no-comments">
          <MessageCircle className="h-10 w-10 text-muted-foreground" />
          <p className="text-muted-foreground font-medium">No comments yet</p>
          <p className="text-sm text-muted-foreground/70">
            When your audience comments on your posts, they will show up here for you to review and respond.
          </p>
        </div>
      ) : (
        <p className="text-muted-foreground">No comments found matching your filters.</p>
      )}
    </div>
  );
}
