import { Skeleton } from "@/components/ui/skeleton";

function PersonaCardSkeleton() {
  return (
    <div className="rounded-xl border border-gray-200/50 dark:border-gray-700/30 bg-white/50 dark:bg-white/5 p-4 space-y-3">
      {/* Avatar + Name */}
      <div className="flex items-center gap-3">
        <Skeleton className="w-12 h-12 rounded-full flex-shrink-0" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      {/* Description lines */}
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-3/5" />
      </div>
      {/* Tags */}
      <div className="flex flex-wrap gap-1.5">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>
    </div>
  );
}

export function PersonaSkeleton() {
  return (
    <div className="w-full overflow-hidden border-0 rounded-3xl p-5 bg-white/35 dark:bg-white/10">
      {/* Header + Page selector */}
      <div className="flex flex-col lg:flex-row justify-between items-center gap-5">
        <div className="space-y-2 mb-1">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-10 w-48 rounded-lg" />
      </div>

      {/* Persona cards grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">
        <PersonaCardSkeleton />
        <PersonaCardSkeleton />
        <PersonaCardSkeleton />
        <PersonaCardSkeleton />
      </div>
    </div>
  );
}
