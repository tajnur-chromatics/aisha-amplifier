import { Skeleton } from "@/components/ui/skeleton";

function PlatformCardSkeleton({ dashed = false }: { dashed?: boolean }) {
  return (
    <div
      className={`py-9 px-1 rounded-3xl bg-card ${dashed ? "border-2 border-dashed opacity-60" : "border-2"} h-full`}
    >
      <div className="flex flex-col items-center justify-center space-y-8 text-center h-full">
        {/* Platform icon(s) */}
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
  );
}

function DualIconCardSkeleton({ dashed = false }: { dashed?: boolean }) {
  return (
    <div
      className={`py-9 px-1 rounded-3xl bg-card ${dashed ? "border-2 border-dashed opacity-60" : "border-2"} h-full`}
    >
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
  );
}

export function AccountsSkeleton() {
  return (
    <div className="bg-white/20 dark:bg-white/5 rounded-3xl p-6 sm:p-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Facebook & Instagram */}
        <DualIconCardSkeleton />
        {/* Instagram */}
        <PlatformCardSkeleton />
        {/* TikTok */}
        <PlatformCardSkeleton />
        {/* YouTube (coming soon) */}
        <PlatformCardSkeleton dashed />
        {/* X (coming soon) */}
        <PlatformCardSkeleton dashed />
      </div>
    </div>
  );
}
