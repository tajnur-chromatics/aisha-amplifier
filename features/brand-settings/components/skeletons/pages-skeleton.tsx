import { Skeleton } from "@/components/ui/skeleton";

function PageCardSkeleton() {
  return (
    <div className="p-3 sm:p-4 bg-primary/5 rounded-xl border border-primary/10 dark:border-primary/20 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* Avatar */}
          <Skeleton className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex-shrink-0" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24 rounded-full" />
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-28 rounded-full" />
        </div>
      </div>
      {/* Automation toggles */}
      <div className="flex flex-wrap gap-2 pl-[52px] sm:pl-[60px]">
        <Skeleton className="h-7 w-28 rounded-full" />
        <Skeleton className="h-7 w-28 rounded-full" />
        <Skeleton className="h-7 w-24 rounded-full" />
      </div>
    </div>
  );
}

function AvailablePageSkeleton() {
  return (
    <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 p-3 sm:p-4 bg-white/50 dark:bg-white/5 rounded-xl border border-gray-200/50 dark:border-gray-700/30">
      <div className="flex items-center gap-3 min-w-0">
        <Skeleton className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex-shrink-0" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-4 w-28 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-9 w-full xl:w-24 rounded-md" />
    </div>
  );
}

export function PagesSkeleton() {
  return (
    <div className="bg-white/20 dark:bg-white/5 rounded-3xl p-6 sm:p-8">
      <div className="flex flex-col gap-6 sm:gap-8">
        {/* Header with platform logos */}
        <div>
          <div className="flex justify-center mb-4 sm:mb-6">
            <div className="flex items-center">
              <Skeleton className="w-14 h-14 sm:w-16 sm:h-16 md:w-22 md:h-22 rounded-full" />
              <Skeleton className="w-14 h-14 sm:w-16 sm:h-16 md:w-22 md:h-22 rounded-full -ml-2 sm:-ml-3 md:-ml-4" />
            </div>
          </div>
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <div className="flex items-center justify-center gap-2">
              <Skeleton className="w-5 h-5 sm:w-6 sm:h-6 rounded-full" />
              <Skeleton className="h-6 w-52" />
            </div>
            <Skeleton className="h-4 w-72 mx-auto" />
          </div>
        </div>

        {/* Update Knowledge Bank button */}
        <div className="flex justify-end">
          <Skeleton className="h-8 w-48 rounded-full" />
        </div>

        {/* Connected Pages */}
        <div className="space-y-3">
          <Skeleton className="h-3 w-32" />
          <div className="space-y-2">
            <PageCardSkeleton />
            <PageCardSkeleton />
          </div>
        </div>

        {/* Available Pages */}
        <div className="space-y-3">
          <Skeleton className="h-3 w-36" />
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="w-4 h-4 rounded" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-16" />
            </div>
            <AvailablePageSkeleton />
            <AvailablePageSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}
