import { Skeleton } from "@/components/ui/skeleton";

interface CalendarPostCardSkeletonProps {
  showThumbnail?: boolean;
  /** Render as a 3-card stacked skeleton to match collapsed hour slot layout */
  stacked?: boolean;
}

function SingleCardSkeleton({
  showThumbnail = true,
}: {
  showThumbnail?: boolean;
}) {
  return (
    <div className="rounded-2xl bg-background dark:bg-accent overflow-hidden shadow-[0px_-2px_10px_0px_rgba(0,0,0,0.1)]">
      {/* Header skeleton */}
      <div className="px-2 py-2 xl:px-3 xl:py-2.5 border-b border-black/5 dark:border-border">
        {/* Desktop layout */}
        <div className="hidden xl:flex items-center justify-between">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <Skeleton className="h-[30px] w-[30px] rounded-full flex-shrink-0" />
            <div className="flex flex-col gap-[5px] min-w-0 flex-1">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-2.5 w-14" />
            </div>
          </div>
          <div className="flex flex-col items-end gap-[3px] flex-shrink-0">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-5 w-16 rounded-[20px]" />
          </div>
        </div>

        {/* Tablet/mobile layout */}
        <div className="xl:hidden">
          <div className="flex items-center justify-between gap-1">
            <Skeleton className="h-6 w-6 rounded-full flex-shrink-0" />
            <Skeleton className="h-2.5 w-10" />
          </div>
          <div className="flex items-center justify-end mt-1">
            <Skeleton className="h-4 w-14 rounded-[20px]" />
          </div>
          <div className="mt-1">
            <Skeleton className="h-2.5 w-16" />
          </div>
        </div>
      </div>

      {/* Caption skeleton */}
      <div className="px-3 py-2 space-y-1.5">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
      </div>

      {/* Thumbnail skeleton */}
      {showThumbnail && <Skeleton className="h-[150px] w-full rounded-none" />}
    </div>
  );
}

/** Header-only skeleton for stacked cards behind the front card */
function StackedHeaderSkeleton() {
  return (
    <div className="rounded-2xl bg-background dark:bg-accent overflow-hidden shadow-[0px_-2px_10px_0px_rgba(0,0,0,0.1)]">
      <div className="px-2 py-2 xl:px-3 xl:py-2.5">
        <div className="hidden xl:flex items-center justify-between">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <Skeleton className="h-[30px] w-[30px] rounded-full flex-shrink-0" />
            <div className="flex flex-col gap-[5px] min-w-0 flex-1">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-2.5 w-14" />
            </div>
          </div>
          <div className="flex flex-col items-end gap-[3px] flex-shrink-0">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-5 w-16 rounded-[20px]" />
          </div>
        </div>
        <div className="xl:hidden">
          <div className="flex items-center justify-between gap-1">
            <Skeleton className="h-6 w-6 rounded-full flex-shrink-0" />
            <Skeleton className="h-2.5 w-10" />
          </div>
          <div className="flex items-center justify-end mt-1">
            <Skeleton className="h-4 w-14 rounded-[20px]" />
          </div>
        </div>
      </div>
    </div>
  );
}

const STACK_OFFSET = 52;

export function CalendarPostCardSkeleton({
  showThumbnail = true,
  stacked = false,
}: CalendarPostCardSkeletonProps) {
  if (!stacked) {
    return <SingleCardSkeleton showThumbnail={showThumbnail} />;
  }

  // 3-card stacked skeleton: 2 header-only cards behind + 1 full card in front
  return (
    <div
      className="relative"
      style={{ paddingTop: 2 * STACK_OFFSET }}
    >
      {[0, 1].map((i) => (
        <div
          key={i}
          className="absolute left-0 right-0"
          style={{ top: i * STACK_OFFSET, zIndex: i + 1 }}
        >
          <StackedHeaderSkeleton />
        </div>
      ))}
      <div className="relative" style={{ zIndex: 3 }}>
        <SingleCardSkeleton showThumbnail={showThumbnail} />
      </div>
    </div>
  );
}
