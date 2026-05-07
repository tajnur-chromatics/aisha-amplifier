import { Skeleton } from "@/components/ui/skeleton";

export function FeedFeatureCardSkeleton() {
  return (
    <div
      className="@container rounded-xl bg-card dark:bg-white/5 shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-transparent"
      data-testid="feed-feature-card-skeleton"
    >
      {/* Header - avatar + name/date, sentiment badge */}
      <div className="flex items-center justify-between border-b p-3">
        <div className="flex items-center gap-2 min-w-0">
          <Skeleton className="w-10 h-10 rounded-full shrink-0" />
          <div className="min-w-0">
            <Skeleton className="h-3.5 w-36 mb-1.5" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <Skeleton className="h-7 w-20 rounded-full" />
      </div>

      {/* Text */}
      <div className="p-3 space-y-2">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-11/12" />
        <Skeleton className="h-3.5 w-4/5" />
      </div>

      {/* Media */}
      <div className="mb-3">
        <Skeleton className="h-[260px] w-full rounded-none" />
      </div>

      {/* Reaction badges row */}
      <div className="grid grid-cols-2 @[280px]:grid-cols-4 gap-2 p-3 pt-0">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-9 rounded-lg" />
        ))}
      </div>

      {/* Insight section */}
      <div className="p-3 pt-0">
        <div className="bg-[#eaeaea82] dark:bg-white/5 rounded-xl p-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-20" />
          </div>
          <div className="grid grid-cols-2 @[280px]:grid-cols-3 gap-2 mt-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl bg-white/50 dark:bg-white/5 p-2">
                <Skeleton className="h-4 w-10 mb-1" />
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Deep Insight button */}
      <div className="flex items-center justify-between p-3 pt-0.5">
        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>
    </div>
  );
}
