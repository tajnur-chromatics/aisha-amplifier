"use client";

import { useMemo } from "react";
import { Activity, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useCommentAudits } from "@/features/engagement-center/hooks/use-comment-audit-hooks";
import { transformToTimelineItems } from "@/features/engagement-center/utils/audit-utils";
import { TimelineItem } from "@/features/engagement-center/components/comment-audit-card/timeline-item";

interface CommentAuditCardProps {
  commentId?: number;
  pageSize?: number;
}

// Main Component
export function CommentAuditCard({
  commentId,
  pageSize = 10,
}: CommentAuditCardProps) {
  const { audits, pagination, isLoading, error } = useCommentAudits({
    bentoCommentId: commentId ?? 0,
    pageNumber: 1,
    pageSize,
  });

  const timelineItems = useMemo(() => {
    if (!audits) return [];
    // Sort by ID descending (most recent first)
    return transformToTimelineItems(audits).sort((a, b) => b.id - a.id);
  }, [audits]);

  return (
    <div className="rounded-xl bg-white/40 dark:bg-white/5 p-4">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-semibold">Activity Log</h2>
        {pagination && (
          <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
            {pagination.totalItems} event
            {pagination.totalItems !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <div className="relative">
        {isLoading && <LoadingState />}

        {error && <ErrorState message="Failed to load activity log" />}

        {!isLoading && !error && timelineItems.length === 0 && <EmptyState />}

        {!isLoading && !error && timelineItems.length > 0 && (
          <div>
            {timelineItems.map((item, index) => (
              <TimelineItem
                key={item.id}
                item={item}
                isLast={index === timelineItems.length - 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Empty State Component
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-5 text-center">
      <Activity className="w-10 h-10 text-muted-foreground/50 mb-2" />
      <p className="text-sm text-muted-foreground">No activity log found</p>
    </div>
  );
}

// Error State Component
function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-5 text-center">
      <AlertCircle className="w-10 h-10 text-destructive/50 mb-2" />
      <p className="text-sm text-destructive">{message}</p>
    </div>
  );
}

// Loading State Component
function LoadingState() {
  return (
    <div>
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex gap-4 relative">
          {/* Left side - Source badge */}
          <div className="shrink-0 w-16 pt-1">
            <Skeleton className="h-5 w-14 rounded" />
          </div>

          {/* Timeline connector */}
          <div className="relative flex flex-col items-center">
            {i !== 4 && (
              <Skeleton className="absolute left-1/2 -translate-x-1/2 top-0 w-0.5 h-full" />
            )}
            <Skeleton className="relative w-9 h-9 rounded-full z-10 shrink-0" />
          </div>

          {/* Right side - Content */}
          <div className="flex-1 min-w-0 pb-6">
            <Skeleton className="h-4 w-2/3 mt-1" />
            <div className="mt-3 space-y-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-3/4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}