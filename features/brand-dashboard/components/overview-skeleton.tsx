import { Skeleton } from "@/components/ui/skeleton";

export function OverviewSkeleton() {
  return (
    <div>
      {/* Hero card */}
      <Skeleton className="rounded-xl h-[340px] w-full" />

      {/* Performance Overview + AI Daily Plan + AI Behavior Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-3 mt-4">
        <div className="col-span-1 xl:col-span-3 flex flex-col">
          {/* Performance Overview */}
          <div className="bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 rounded-xl p-3 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <Skeleton className="h-7 w-52 rounded-md" />
              <Skeleton className="h-9 w-36 rounded-md" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-white/10 border border-white/10 dark:border-white/12 rounded-xl p-3"
                >
                  <div className="flex items-center gap-6">
                    <Skeleton className="w-8 h-8 ml-3 rounded-full" />
                    <div className="flex flex-col gap-1">
                      <Skeleton className="h-8 w-12 rounded-md" />
                      <Skeleton className="h-5 w-20 rounded-md" />
                      <Skeleton className="h-3 w-28 rounded-md" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* AI Daily Plan */}
          <Skeleton className="rounded-xl h-[280px] mt-3" />
        </div>
        {/* AI Behavior Controls */}
        <div className="col-span-1 xl:col-span-2">
          <Skeleton className="rounded-xl h-full min-h-[400px]" />
        </div>
      </div>

      {/* Pending Decisions + Platform Performance */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 mt-3">
        <Skeleton className="rounded-xl h-[380px]" />
        <Skeleton className="rounded-xl h-[380px]" />
      </div>

      {/* Best Content Formats */}
      <div className="my-3">
        <Skeleton className="rounded-xl h-[380px]" />
      </div>

      {/* Scheduled Posts + Recent AI Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-3 mt-4">
        <div className="col-span-1 xl:col-span-3">
          <Skeleton className="rounded-xl h-[350px]" />
        </div>
        <div className="col-span-1 xl:col-span-2">
          <Skeleton className="rounded-xl h-[350px]" />
        </div>
      </div>
    </div>
  );
}
