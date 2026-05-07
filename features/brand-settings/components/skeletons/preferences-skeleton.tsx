import { Skeleton } from "@/components/ui/skeleton";

function PreferenceCardSkeleton() {
  return (
    <div className="bg-white/50 dark:bg-white/5 rounded-xl border border-gray-200/50 dark:border-gray-700/30 overflow-hidden">
      {/* Card Header - Avatar + Page name + Badge + Edit */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-200/50 dark:border-gray-700/30">
        <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
        <div className="flex-1 min-w-0 space-y-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-24" />
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-md" />
        </div>
      </div>

      {/* Card Body - Preference fields */}
      <div className="p-4 space-y-4">
        {/* Language */}
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-16" />
          <div className="flex flex-wrap gap-1.5">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-14 rounded-full" />
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-24" />
          <div className="flex flex-wrap gap-1.5">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        </div>

        {/* Sub Topics */}
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-20" />
          <div className="flex flex-wrap gap-1.5">
            <Skeleton className="h-5 w-18 rounded-full" />
            <Skeleton className="h-5 w-22 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        </div>

        {/* Post Types */}
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-20" />
          <div className="flex flex-wrap gap-1.5">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        </div>

        {/* Target Audience */}
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-28" />
          <div className="flex flex-wrap gap-1.5">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PreferencesSkeleton() {
  return (
    <div className="bg-white/20 dark:bg-white/5 rounded-3xl p-6 sm:p-8">
      <div className="flex flex-col gap-6 sm:gap-8">
        {/* Header */}
        <div className="text-center space-y-3 max-w-xl mx-auto">
          <div className="flex items-center justify-center gap-2">
            <Skeleton className="w-5 h-5 sm:w-6 sm:h-6 rounded" />
            <Skeleton className="h-6 w-40" />
          </div>
          <Skeleton className="h-4 w-72 mx-auto" />
        </div>

        {/* Preference Cards */}
        <div className="space-y-4">
          <PreferenceCardSkeleton />
          <PreferenceCardSkeleton />
        </div>
      </div>
    </div>
  );
}
