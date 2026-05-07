"use client";

import { FileX } from "lucide-react";
import { memo, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import type { ContentStudioTabId } from "@/features/content-studio/types";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { ContentStudioCard } from "./content-studio-card";

function SkeletonCard({ index }: { index: number }) {
  return (
    <div className="rounded-2xl overflow-hidden bg-background dark:bg-accent">
      {index % 3 !== 0 && <Skeleton className="h-[230px] w-full rounded-none" />}
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
        <Skeleton className={cn("w-full", index % 3 === 0 ? "h-24" : "h-10")} />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

function useColumnCount() {
  const [mounted, setMounted] = useState(false);
  const is2xl = useMediaQuery("(min-width: 1536px)");
  const isLg = useMediaQuery("(min-width: 1024px)");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return 2;
  return is2xl ? 4 : isLg ? 2 : 1;
}

function distributeToColumns<T>(items: T[], numColumns: number): T[][] {
  const columns: T[][] = Array.from({ length: numColumns }, () => []);
  items.forEach((item, i) => {
    columns[i % numColumns].push(item);
  });
  return columns;
}

interface ContentStudioGridProps {
  posts: AishaScheduler[];
  isLoading: boolean;
  activeTab: ContentStudioTabId;
  emptyStateMessage?: string;
  onPostClick?: (post: AishaScheduler) => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
}

export const ContentStudioGrid = memo(function ContentStudioGrid({
  posts,
  isLoading,
  activeTab,
  emptyStateMessage = "No content found",
  onPostClick,
  hasMore,
  isLoadingMore,
  onLoadMore,
}: ContentStudioGridProps) {
  const numColumns = useColumnCount();

  const columnBuckets = useMemo(() => distributeToColumns(posts, numColumns), [posts, numColumns]);

  const hideErrorBorder = activeTab === "blocked" || activeTab === "failed";

  // Loading state
  if (isLoading) {
    const skeletons = Array.from({ length: 8 }, (_, i) => i);
    const skeletonColumns = distributeToColumns(skeletons, numColumns);
    return (
      <div className="flex gap-4 items-start">
        {skeletonColumns.map((colItems, colIdx) => (
          <div key={colIdx} className="flex flex-col gap-4 flex-1 min-w-0">
            {colItems.map((i) => (
              <SkeletonCard key={i} index={i} />
            ))}
          </div>
        ))}
      </div>
    );
  }

  // Empty state
  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="rounded-full bg-muted p-6 mb-4">
          <FileX className="h-12 w-12 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-primary mb-2">{emptyStateMessage}</h3>
        <p className="text-sm text-muted-foreground max-w-md">
          Try adjusting your filters or create new content to get started.
        </p>
      </div>
    );
  }

  // Content grid - round-robin column distribution for row-major reading order
  return (
    <div className="space-y-4">
      <div className="flex gap-4 items-start">
        {columnBuckets.map((colPosts, colIdx) => (
          <div key={colIdx} className="flex flex-col gap-4 flex-1 min-w-0">
            {colPosts.map((post) => (
              <ContentStudioCard
                key={post.bentoSchedulerId}
                post={post}
                onClick={onPostClick}
                hideErrorBorder={hideErrorBorder}
              />
            ))}
            {isLoadingMore && <SkeletonCard index={colIdx} />}
          </div>
        ))}
      </div>

      {hasMore && !isLoadingMore && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            className="h-10 px-6 rounded-xl bg-white dark:bg-accent border-[#e5e5ec] dark:border-border text-[14px] font-semibold text-[#20263a] dark:text-primary cursor-pointer"
            onClick={onLoadMore}
          >
            Load More
          </Button>
        </div>
      )}
    </div>
  );
});
