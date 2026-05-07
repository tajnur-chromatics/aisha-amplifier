import { Skeleton } from "@/components/ui/skeleton";

export function InstagramAccountsSkeleton() {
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
            <Skeleton className="h-7 w-48" />
          </div>
          <Skeleton className="h-4 w-96 mx-auto" />
        </div>
      </div>

      {/* Accounts Grouped by Brand Skeleton */}
      <div className="space-y-4">
        {/* Group Label */}
        <div className="space-y-3">
          <Skeleton className="h-4 w-44" />
          <div className="space-y-3">
            {/* Account Card 1 */}
            <div className="rounded-2xl border border-border/40 bg-card/60 backdrop-blur-sm overflow-hidden">
              <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-12 h-12 rounded-full shrink-0" />
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton className="h-8 w-20 rounded-full" />
                  <Skeleton className="h-8 w-24 rounded-full" />
                </div>
              </div>
            </div>

            {/* Account Card 2 */}
            <div className="rounded-2xl border border-border/40 bg-card/60 backdrop-blur-sm overflow-hidden">
              <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-12 h-12 rounded-full shrink-0" />
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-36" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton className="h-8 w-20 rounded-full" />
                  <Skeleton className="h-8 w-24 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Section Skeleton */}
      <div className="flex flex-col items-center gap-4 sm:gap-6">
        <div className="flex flex-col gap-3 w-full max-w-lg">
          <Skeleton className="w-full h-13 rounded-full" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="w-3 h-3" />
          <Skeleton className="w-48 h-3" />
        </div>
      </div>
    </div>
  );
}
