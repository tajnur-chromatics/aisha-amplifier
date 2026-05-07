import { Skeleton } from "@/components/ui/skeleton";

export function TikTokAccountSkeleton() {
  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Back Button Skeleton */}
      <div className="flex items-center gap-2 w-fit">
        <Skeleton className="w-4 h-4" />
        <Skeleton className="w-24 h-4" />
      </div>

      {/* Header Section Skeleton */}
      <div>
        <div className="flex justify-center mb-4 sm:mb-6 md:mb-8">
          <div className="relative">
            <Skeleton className="w-14 h-14 rounded-full" />
          </div>
        </div>

        <div className="text-center space-y-3 sm:space-y-4 max-w-xl mx-auto">
          <div className="flex items-center justify-center gap-2">
            <Skeleton className="w-6 h-6 rounded-full" />
            <Skeleton className="h-7 w-44" />
          </div>
          <Skeleton className="h-4 w-80 mx-auto" />
        </div>
      </div>

      {/* Connected Account Info Skeleton */}
      <div className="space-y-3">
        <Skeleton className="h-4 w-40" />
        <div className="bg-white/40 dark:bg-white/5 rounded-[20px] p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-48" />
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Skeleton className="h-10 w-28 rounded-full" />
              <Skeleton className="h-10 w-32 rounded-full" />
            </div>
          </div>
        </div>

        {/* Token Expiry Info Skeleton */}
        <div className="bg-white/40 dark:bg-white/5 rounded-[20px] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Skeleton className="w-4 h-4" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="grid gap-2">
            <div className="flex justify-between items-center">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-28" />
            </div>
            <div className="flex justify-between items-center">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-4 w-28" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
