export function EngagementTimelineChartSkeleton() {
  // Heights roughly matching the red bar chart (13 bars for 0h-24h)
  const barHeights = [55, 35, 45, 70, 95, 62, 58, 50, 22, 35, 58, 72, 95];

  return (
    <div className="rounded-xl bg-white/50 dark:bg-white/5 p-4">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium">Engagement Timeline</h3>
      </div>
      <div className="h-60 w-full flex items-end gap-1 pl-8 pr-2 pb-6">
        {barHeights.map((h, i) => (
          <div key={i} className="flex-1 flex flex-col justify-end">
            <div
              className="w-full bg-[#EF4444]/15 dark:bg-[#EF4444]/15 animate-pulse rounded-sm"
              style={{ height: `${h}%` }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
