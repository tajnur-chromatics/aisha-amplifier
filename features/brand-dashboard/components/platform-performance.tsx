import { ArrowDown, ArrowUp, BarChart3, Info } from "lucide-react";
import React from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { MIN_CHART_DATA_POINTS } from "../constants";
import type { PlatformCardData } from "../types";

interface PlatformPerformanceProps {
  platformCards: PlatformCardData[];
  isLoading?: boolean;
}

const MemoizedPlatformChart = React.memo(
  ({ data, up, id }: { data: Record<string, number | string>[]; name: string; up: boolean; id: string | number }) => {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={up ? "#22c55e" : "#ef4444"} stopOpacity={0.3} />
              <stop offset="100%" stopColor={up ? "#22c55e" : "#ef4444"} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={up ? "#22c55e" : "#ef4444"}
            strokeWidth={2}
            fill={`url(#fill-${id})`}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    );
  },
);

MemoizedPlatformChart.displayName = "MemoizedPlatformChart";

function PlatformPerformanceSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 mt-3 flex-1 auto-rows-fr">
      {[1, 2].map((i) => (
        <div
          key={i}
          className="rounded-xl bg-white/70 dark:bg-white/5 border border-gray-100 dark:border-white/10 p-3 flex flex-col"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="w-5 h-5 rounded-full" />
              <Skeleton className="w-20 h-4 rounded" />
            </div>
            <Skeleton className="w-14 h-5 rounded-full" />
          </div>
          <div className="flex items-end justify-between mt-auto pt-3">
            <div className="flex-1 min-w-0 h-16 pr-5">
              <Skeleton className="w-full h-full rounded" />
            </div>
            <Skeleton className="w-16 h-8 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PlatformPerformance({ platformCards, isLoading }: PlatformPerformanceProps) {
  const hasChartData =
    platformCards.length > 0 &&
    platformCards.some((p) => p.data && p.data.length >= MIN_CHART_DATA_POINTS && p.data.some((d) => d.v > 0));

  return (
    <div className="h-full flex flex-col bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 rounded-xl p-3">
      <h1 className="flex items-center gap-2 text-xl font-medium dark:text-white">
        Platform Performance
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="w-5 h-5 text-gray-500" />
          </TooltipTrigger>
          <TooltipContent>
            <p>
              Shows how each connected platform is performing. The percentage is your average engagement over the last 7
              days, and the trend compares it to the 7 days before that.
            </p>
          </TooltipContent>
        </Tooltip>
      </h1>
      {isLoading ? (
        <PlatformPerformanceSkeleton />
      ) : !hasChartData ? (
        <div
          className="flex-1 flex flex-col items-center justify-center gap-3 py-10"
          data-testid="platform-performance-empty"
        >
          <div className="rounded-full bg-gray-100 dark:bg-white/10 p-4">
            <BarChart3 className="w-8 h-8 text-gray-400 dark:text-gray-500" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Not enough data to display</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 max-w-[300px]">
              Performance insights will appear here once there is enough engagement activity
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 mt-3 flex-1 auto-rows-fr">
          {platformCards.map((p, index) => (
            <Tooltip key={`${p.name}-${index}`}>
              <TooltipTrigger asChild>
                <div className="rounded-xl bg-white/70 dark:bg-white/5 border border-gray-100 dark:border-white/10 p-3 cursor-default flex flex-col">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {p.icon}
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{p.name}</span>
                    </div>
                    <span
                      className={`flex items-center gap-0.5 text-xs font-medium px-2 py-0.5 rounded-full
            ${
              p.up
                ? "text-green-700 dark:text-green-400 border border-green-200 dark:border-green-500/50"
                : "text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/50"
            }`}
                    >
                      {p.up ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                      {p.change}%
                    </span>
                  </div>

                  {/* Value + Sparkline */}
                  <div className="flex items-end justify-between mt-auto pt-3">
                    <div className="flex-1 min-w-0 h-16 pr-5">
                      <MemoizedPlatformChart data={p.data} name={p.name} up={p.up} id={index} />
                    </div>
                    <h2 className="text-2xl font-medium text-gray-900 dark:text-white">{p.value}</h2>
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Average {p.name} engagement over the last 7 days. The trend compares it to the previous 7 days.</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      )}
    </div>
  );
}
