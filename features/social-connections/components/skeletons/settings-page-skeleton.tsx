import { Skeleton } from "@/components/ui/skeleton";

export function SettingsPageSkeleton() {
  return (
    <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6">
      {/* Header Skeleton */}
      <div className="mb-6 sm:mb-8">
        <div className="text-center px-4">
          <Skeleton className="h-8 sm:h-10 w-64 mx-auto mb-2" />
          <Skeleton className="h-4 sm:h-5 w-96 mx-auto" />
        </div>
      </div>

      {/* Content Container Skeleton */}
      <div className="bg-white/20 dark:bg-white/5 rounded-3xl p-6 sm:p-8 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Facebook & Instagram Card Skeleton */}
          <div className="py-9 px-1 rounded-3xl bg-card border-2 h-full">
            <div className="flex flex-col items-center justify-center space-y-8 text-center h-full">
              {/* Two overlapping icons */}
              <div className="flex">
                <Skeleton className="w-18 h-18 rounded-full z-0" />
                <Skeleton className="w-18 h-18 rounded-full -ml-[1.35rem] z-10" />
              </div>
              {/* Name + description */}
              <div className="flex flex-col items-center space-y-2">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-64" />
              </div>
            </div>
          </div>

          {/* Instagram Card Skeleton */}
          <div className="py-9 px-1 rounded-3xl bg-card border-2 h-full">
            <div className="flex flex-col items-center justify-center space-y-8 text-center h-full">
              {/* Platform icon */}
              <div className="flex">
                <Skeleton className="w-18 h-18 rounded-full" />
              </div>
              {/* Name + description */}
              <div className="flex flex-col items-center space-y-2">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-56" />
              </div>
            </div>
          </div>

          {/* TikTok Card Skeleton */}
          <div className="py-9 px-1 rounded-3xl bg-card border-2 h-full">
            <div className="flex flex-col items-center justify-center space-y-8 text-center h-full">
              {/* Platform icon */}
              <div className="flex">
                <Skeleton className="w-18 h-18 rounded-full" />
              </div>
              {/* Name + description */}
              <div className="flex flex-col items-center space-y-2">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-48" />
              </div>
            </div>
          </div>

          {/* YouTube (Coming Soon) Card Skeleton */}
          <div className="py-9 px-1 rounded-3xl bg-card border-2 border-dashed opacity-60 h-full">
            <div className="flex flex-col items-center justify-center space-y-8 text-center h-full">
              {/* Platform icon */}
              <div className="flex">
                <Skeleton className="w-18 h-18 rounded-full" />
              </div>
              {/* Name + description */}
              <div className="flex flex-col items-center space-y-2">
                <Skeleton className="h-6 w-36" />
                <Skeleton className="h-4 w-40" />
              </div>
            </div>
          </div>

          {/* X (Coming Soon) Card Skeleton */}
          <div className="py-9 px-1 rounded-3xl bg-card border-2 border-dashed opacity-60 h-full">
            <div className="flex flex-col items-center justify-center space-y-8 text-center h-full">
              {/* Platform icon */}
              <div className="flex">
                <Skeleton className="w-18 h-18 rounded-full" />
              </div>
              {/* Name + description */}
              <div className="flex flex-col items-center space-y-2">
                <Skeleton className="h-6 w-44" />
                <Skeleton className="h-4 w-48" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
