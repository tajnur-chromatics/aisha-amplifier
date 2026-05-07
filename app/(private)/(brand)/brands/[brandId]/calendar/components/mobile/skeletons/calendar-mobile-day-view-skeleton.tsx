import { Skeleton } from "@/components/ui/skeleton";

function DayPostRowSkeleton() {
  return (
    <div className="bg-background dark:bg-accent rounded-lg p-3 mt-2 shadow-sm border border-border flex items-center justify-between">
      {/* Left: Time column */}
      <div className="shrink-0 w-10 text-right pr-2 border-r border-border mr-3 flex flex-col items-end gap-1">
        <Skeleton className="h-4 w-9 rounded" />
        <Skeleton className="h-2.5 w-5 rounded" />
      </div>

      {/* Center: Thumbnail + Title/Account */}
      <div className="flex-1 flex items-center gap-3 min-w-0">
        {/* Thumbnail */}
        <div className="relative shrink-0">
          <Skeleton className="w-10 h-10 rounded" />
          <Skeleton className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full" />
        </div>

        {/* Title + Account name */}
        <div className="flex flex-col gap-1 min-w-0">
          <Skeleton className="h-3.5 w-28 rounded" />
          <Skeleton className="h-3 w-36 rounded" />
        </div>
      </div>

      {/* Right: Status badge */}
      <div className="flex items-center gap-2 pl-2 shrink-0">
        <Skeleton className="h-5 w-16 rounded-sm" />
      </div>
    </div>
  );
}

interface CalendarMobileDayViewSkeletonProps {
  count?: number;
}

export function CalendarMobileDayViewSkeleton({
  count = 4,
}: CalendarMobileDayViewSkeletonProps) {
  return (
    <div className="pb-6">
      {/* Morning section */}
      <div>
        <div className="px-4 py-1">
          <Skeleton className="h-3 w-16 rounded" />
        </div>
        <div className="px-4 space-y-3">
          {Array.from({ length: Math.ceil(count / 2) }).map((_, i) => (
            <DayPostRowSkeleton key={`morning-${i}`} />
          ))}
        </div>
      </div>

      {/* Afternoon section */}
      <div>
        <div className="px-4 py-1 mt-2">
          <Skeleton className="h-3 w-20 rounded" />
        </div>
        <div className="px-4 space-y-3">
          {Array.from({ length: Math.floor(count / 2) }).map((_, i) => (
            <DayPostRowSkeleton key={`afternoon-${i}`} />
          ))}
        </div>
      </div>
    </div>
  );
}