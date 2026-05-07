import { Skeleton as BaseSkeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <BaseSkeleton
      className={cn("bg-muted-foreground/15 animate-[pulse_1.2s_ease-in-out_infinite]", className)}
      {...props}
    />
  );
}

function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-border/40 p-5 space-y-4 bg-card">
      <div className="flex items-start justify-between">
        <Skeleton className="h-9 w-9 rounded-lg" />
        <Skeleton className="h-4 w-4 rounded-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-7 w-20" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

function ChartCardSkeleton({ height = "h-44" }: { height?: string }) {
  return (
    <div className="rounded-xl border border-border/40 bg-card p-6">
      <Skeleton className="h-4 w-32 mb-4" />
      <Skeleton className={`${height} w-full rounded-lg`} />
    </div>
  );
}

export function AnalyticsSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Hero stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={`hero-${i}`} />
        ))}
      </div>

      {/* Secondary stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={`sec-${i}`} />
        ))}
      </div>

      {/* Content Pipeline section label */}
      <div className="space-y-1">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-56" />
      </div>

      {/* Two pie chart cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={`pie-${i}`} className="rounded-xl border border-border/40 bg-card p-6">
            <Skeleton className="h-4 w-28 mb-4" />
            <div className="flex items-center gap-6">
              <Skeleton className="h-40 w-40 rounded-full shrink-0" />
              <div className="space-y-3 flex-1">
                {Array.from({ length: i === 0 ? 5 : 3 }).map((_, j) => (
                  <div key={j} className="flex items-center gap-2">
                    <Skeleton className="h-2.5 w-2.5 rounded-full" />
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-3 w-8 ml-auto" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Content Activity bar chart */}
      <div className="rounded-xl border border-border/40 bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-4 w-28" />
          <div className="flex gap-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <Skeleton className="h-52 w-full rounded-lg" />
      </div>

      {/* Brand Comparison section label */}
      <div className="space-y-1">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-3 w-48" />
      </div>

      {/* Brand table */}
      <div className="rounded-xl border border-border/40 bg-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-3 w-24" />
        </div>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={`row-${i}`} className="flex items-center gap-4 py-1">
            <Skeleton className="h-7 w-7 rounded-full shrink-0" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-4 w-10 ml-auto" />
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-4 w-8" />
            <Skeleton className="h-4 w-8" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function BrandAnalyticsSkeleton() {
  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Tabs bar */}
      <Skeleton className="h-11 w-full max-w-sm rounded-xl" />

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={`stat-${i}`} />
        ))}
      </div>

      {/* Secondary stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={`stat2-${i}`} />
        ))}
      </div>

      {/* Health score + Engagement trend side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border/40 bg-card p-6 space-y-4">
          <Skeleton className="h-4 w-28" />
          <div className="flex justify-center">
            <Skeleton className="h-40 w-40 rounded-full" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-8" />
                </div>
                <Skeleton className="h-1.5 w-full rounded-full" />
              </div>
            ))}
          </div>
        </div>
        <ChartCardSkeleton height="h-64" />
      </div>

      {/* Trend charts */}
      <ChartCardSkeleton />
    </div>
  );
}
