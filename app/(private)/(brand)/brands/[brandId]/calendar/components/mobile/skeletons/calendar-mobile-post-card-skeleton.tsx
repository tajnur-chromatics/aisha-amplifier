import { Skeleton } from "@/components/ui/skeleton";

function CalendarMobilePostCardSkeleton() {
  return (
    <div className="bg-background dark:bg-accent rounded-2xl border border-border overflow-hidden shadow-sm">
      {/* Header: Avatar + Account info + Status + Time */}
      <div className="px-3.5 pt-3.5 pb-2.5 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {/* Avatar */}
          <div className="relative shrink-0">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full" />
          </div>
          {/* Name + Platform */}
          <div className="flex flex-col gap-1 min-w-0">
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="h-3 w-16 rounded" />
          </div>
        </div>
        {/* Right: Status + Time */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          <Skeleton className="h-5 w-16 rounded-md" />
          <Skeleton className="h-3 w-12 rounded" />
        </div>
      </div>

      {/* Caption */}
      <div className="px-3.5 pb-2.5 space-y-1.5">
        <Skeleton className="h-3.5 w-full rounded" />
        <Skeleton className="h-3.5 w-full rounded" />
        <Skeleton className="h-3.5 w-3/5 rounded" />
      </div>

      {/* Media thumbnail */}
      <div className="mx-3.5 mb-3">
        <Skeleton className="h-[200px] w-full rounded-xl" />
      </div>

      {/* Footer */}
      <div className="px-3.5 pb-3 border-t border-border/50 pt-2.5">
        <Skeleton className="h-3 w-20 rounded" />
      </div>
    </div>
  );
}

interface CalendarMobilePostListSkeletonProps {
  count?: number;
}

export function CalendarMobilePostListSkeleton({
  count = 3,
}: CalendarMobilePostListSkeletonProps) {
  return (
    <div className="px-3 py-3 space-y-1">
      {/* Hour label skeleton */}
      <div className="py-2 px-1">
        <Skeleton className="h-3 w-14 rounded" />
      </div>
      {/* Post card skeletons */}
      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <CalendarMobilePostCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}