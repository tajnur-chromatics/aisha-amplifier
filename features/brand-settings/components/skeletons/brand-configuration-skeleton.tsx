import { Skeleton } from "@/components/ui/skeleton";

export function BrandConfigurationSkeleton() {
  return (
    <div className="bg-white/20 dark:bg-white/5 rounded-3xl p-6 sm:p-8">
      {/* Card with header */}
      <div className="rounded-xl bg-[#F7F7F7] dark:bg-white/5 border border-primary/30 overflow-hidden">
        {/* Card Header - Logo + Brand name + chevron */}
        <div className="flex items-center gap-3 p-4">
          <Skeleton className="w-12 h-12 rounded-lg flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="w-5 h-5 rounded-full" />
        </div>

        {/* Expanded content */}
        <div className="px-4 pb-4 space-y-6">
          {/* Basic Info Section */}
          <div className="space-y-4">
            {/* Brand Name */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>

            {/* Brand Category */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-28" />
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-9 w-24 rounded-lg" />
                ))}
              </div>
            </div>

            {/* Brand Description */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>

            {/* Website */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>

            {/* Logo Image */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>

            {/* Banner Image */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>
          </div>

          {/* Brand Voice Section */}
          <div className="space-y-4">
            {/* Brand Voice */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-36 rounded-lg" />
                ))}
              </div>
            </div>

            {/* Target Audience */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>
          </div>

          {/* AI Settings Section */}
          <div className="space-y-4">
            {/* Autonomy */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>

            {/* Comment Reply Preference */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-44" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>

            {/* Posting Frequency */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-32" />
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 rounded-xl" />
                ))}
              </div>
            </div>

            {/* Creativity Range */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-6 w-12 rounded-full" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>

            {/* Risk Sensitivity */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-6 w-12 rounded-full" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          </div>

          {/* Content Guardrails Section */}
          <div className="space-y-4">
            <Skeleton className="h-3 w-36" />
            {/* Sensitive Topics */}
            <Skeleton className="h-11 w-full rounded-xl" />
            {/* Forbidden Topics */}
            <Skeleton className="h-11 w-full rounded-xl" />
            {/* Detection Settings */}
            <div className="space-y-2">
              <Skeleton className="h-3 w-32" />
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 rounded-xl" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="pt-6">
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}
