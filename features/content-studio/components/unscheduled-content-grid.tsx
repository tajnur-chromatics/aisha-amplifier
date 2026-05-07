"use client";

import { FileX } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { memo, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { AishaAIContent } from "@/features/aisha-ai-content/types";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { UnscheduledContentCard } from "./unscheduled-content-card";

function SkeletonCard({ index }: { index: number }) {
  return (
    <div className="rounded-2xl overflow-hidden bg-background dark:bg-accent">
      {index % 3 !== 0 && <Skeleton className="h-[230px] w-full rounded-none" />}
      <div className="p-4 space-y-3">
        <Skeleton className={cn("w-full", index % 3 === 0 ? "h-24" : "h-10")} />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

function useColumnCount() {
  const [mounted, setMounted] = useState(false);
  const is2xl = useMediaQuery("(min-width: 1536px)");
  const isXl = useMediaQuery("(min-width: 1280px)");
  const isMd = useMediaQuery("(min-width: 768px)");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return 2;
  return is2xl ? 4 : isXl ? 3 : isMd ? 2 : 1;
}

function distributeToColumns<T>(items: T[], numColumns: number): T[][] {
  const columns: T[][] = Array.from({ length: numColumns }, () => []);
  items.forEach((item, i) => {
    columns[i % numColumns].push(item);
  });
  return columns;
}

interface UnscheduledContentGridProps {
  content: AishaAIContent[];
  isLoading: boolean;
  onSchedule?: (content: AishaAIContent) => void;
  onPublishNow?: (content: AishaAIContent) => void;
  onEdit?: (content: AishaAIContent) => void;
  onDelete?: (bentoAIContentId: number) => Promise<void>;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
}

export const UnscheduledContentGrid = memo(function UnscheduledContentGrid({
  content,
  isLoading,
  onSchedule,
  onPublishNow,
  onEdit,
  onDelete,
  hasMore,
  isLoadingMore,
  onLoadMore,
}: UnscheduledContentGridProps) {
  const numColumns = useColumnCount();

  const columnBuckets = useMemo(() => distributeToColumns(content, numColumns), [content, numColumns]);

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
  if (content.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="rounded-full bg-muted p-6 mb-4">
          <FileX className="h-12 w-12 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-primary mb-2">No unscheduled content</h3>
        <p className="text-sm text-muted-foreground max-w-md">
          Content you create manually will appear here until it gets scheduled.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-4 items-start">
        {columnBuckets.map((colItems, colIdx) => (
          <div key={colIdx} className="flex flex-col gap-4 flex-1 min-w-0">
            <AnimatePresence mode="popLayout">
              {colItems.map((item, itemIdx) => (
                <UnscheduledContentCard
                  key={item.bentoAIContentId}
                  content={item}
                  index={colIdx + itemIdx * numColumns}
                  onSchedule={onSchedule}
                  onPublishNow={onPublishNow}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </AnimatePresence>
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
