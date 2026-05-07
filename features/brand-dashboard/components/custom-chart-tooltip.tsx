interface ChartTooltipPayloadEntry {
  dataKey: string;
  value: number;
  color: string;
}

interface CustomChartTooltipProps {
  active?: boolean;
  payload?: ChartTooltipPayloadEntry[];
}

export function CustomChartTooltip({
  active,
  payload,
}: CustomChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 shadow-lg">
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center gap-2 py-0.5">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
            {entry.dataKey}
          </span>
          <span className="text-xs font-semibold text-gray-900 dark:text-white ml-auto">
            {Number(entry.value).toFixed(2)}%
          </span>
        </div>
      ))}
    </div>
  );
}
