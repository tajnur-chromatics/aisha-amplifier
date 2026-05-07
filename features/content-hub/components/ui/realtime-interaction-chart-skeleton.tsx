import DashedGuideRings from "@/assets/icons/content-hub-icons/dashed-guide-rings";

export function RealtimeInteractionChartSkeleton() {
  return (
    <div className="rounded-xl bg-white/50 dark:bg-white/5 p-4">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-medium">Realtime Interaction</h3>
        <p className="text-xs text-muted-foreground mt-1">Data may take a few minutes to reflect in our system</p>
      </div>

      <div className="flex items-center justify-between">
        {/* Left - stats */}
        <div className="space-y-4">
          <div>
            <div className="h-3 w-28 bg-gray-200 dark:bg-white/10 rounded animate-pulse mb-2" />
            <div className="h-9 w-20 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 p-2 -ml-1">
                <div className="w-5 h-5 bg-gray-200 dark:bg-white/10 rounded-sm animate-pulse" />
                <div className="h-3 w-24 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
                <div className="h-3 w-8 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>

        {/* Right - radial chart placeholder with dashed guide rings */}
        <div className="relative w-[180px] h-[180px]">
          <DashedGuideRings className="absolute inset-0 w-full h-full text-muted-foreground" />
          <div className="absolute inset-0 rounded-full border-10 border-gray-200 dark:border-white/10 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
