import { Info, TrendingUp } from "lucide-react";
import React from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipContent, TooltipTrigger, Tooltip as UiTooltip } from "@/components/ui/tooltip";
import { MIN_CHART_DATA_POINTS } from "../constants";
import type { ContentChartPoint, ContentFormatStat } from "../types";
import { CustomChartTooltip } from "./custom-chart-tooltip";

interface BestContentFormatsProps {
  contentFormats: ContentFormatStat[];
  contentChartData: ContentChartPoint[];
  isLoading?: boolean;
}

const MemoizedContentChart = React.memo(
  ({
    contentFormats,
    contentChartData,
  }: {
    contentFormats: ContentFormatStat[];
    contentChartData: ContentChartPoint[];
  }) => {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={contentChartData} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
          <defs>
            {contentFormats.map((f) => (
              <linearGradient key={f.key} id={`grad-${f.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={f.color} stopOpacity={0.1} />
                <stop offset="100%" stopColor={f.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9ca3af" }} />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#9ca3af" }}
            tickFormatter={(v) => `${v}%`}
            domain={[0, "auto"]}
          />
          <Tooltip
            content={<CustomChartTooltip />}
            cursor={{
              stroke: "#9ca3af",
              strokeWidth: 1,
              strokeDasharray: "4 4",
            }}
          />
          {contentFormats.map((f) => (
            <Area
              key={f.key}
              type="monotone"
              dataKey={f.key}
              stroke={f.color}
              strokeWidth={2}
              fill={`url(#grad-${f.key})`}
              dot={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    );
  },
);

MemoizedContentChart.displayName = "MemoizedContentChart";

function BestContentFormatsSkeleton() {
  return (
    <div className="mt-4 bg-white/70 dark:bg-white/5 rounded-lg p-4">
      <div className="flex items-center justify-end gap-4 sm:gap-6 mb-2 flex-wrap">
        {[1, 2, 3].map((i) => (
          <div key={i} className="grid gap-1 border-r last:border-0 pr-4 sm:pr-6">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="w-16 h-7 rounded" />
              <Skeleton className="w-10 h-4 rounded" />
            </div>
            <Skeleton className="w-12 h-3 rounded hidden sm:block" />
          </div>
        ))}
      </div>
      <div className="w-full h-56 sm:h-60">
        <Skeleton className="w-full h-full rounded" />
      </div>
    </div>
  );
}

export function BestContentFormats({ contentFormats, contentChartData, isLoading }: BestContentFormatsProps) {
  const hasChartData =
    contentFormats.length > 0 &&
    contentChartData.length >= MIN_CHART_DATA_POINTS &&
    contentChartData.some((point) =>
      Object.entries(point).some(([key, val]) => key !== "day" && typeof val === "number" && val > 0),
    );

  return (
    <div className="col-span-1 xl:col-span-3 bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 rounded-xl p-3">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-xl font-medium dark:text-white">
          Best Content Formats
          <UiTooltip>
            <TooltipTrigger asChild>
              <Info className="w-5 h-5 text-gray-500" />
            </TooltipTrigger>
            <TooltipContent>
              <p>
                Shows which types of content perform best with your audience. Values are averaged over the last 7 days,
                and the change compares it to the 7 days before that.
              </p>
            </TooltipContent>
          </UiTooltip>
        </h1>
        {!isLoading && contentFormats.length > 0 && (
          <div className="flex items-center gap-4 rounded-full bg-white/70 dark:bg-white/10 px-3 py-1">
            {contentFormats.map((f) => (
              <div key={f.key} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: f.color }} />
                <span className="text-xs text-gray-600 dark:text-gray-400">{f.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {isLoading ? (
        <BestContentFormatsSkeleton />
      ) : !hasChartData ? (
        <div
          className="mt-4 bg-white/70 dark:bg-white/5 rounded-lg p-4 flex flex-col items-center justify-center gap-3 min-h-[280px]"
          data-testid="best-content-formats-empty"
        >
          <div className="rounded-full bg-gray-100 dark:bg-white/10 p-4">
            <TrendingUp className="w-8 h-8 text-gray-400 dark:text-gray-500" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Not enough data to display</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 max-w-[450px]">
              Content format insights will appear here once there is enough engagement activity
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4 bg-white/70 dark:bg-white/5 rounded-lg p-4">
          {/* Stat pills */}
          <div className="flex items-center justify-end gap-4 sm:gap-6 mb-2 flex-wrap">
            {contentFormats.map((f) => (
              <UiTooltip key={f.key}>
                <TooltipTrigger asChild>
                  <div className="grid gap-1 border-r last:border-0 pr-4 sm:pr-6 cursor-default">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl text-gray-900 dark:text-white">{f.value}</span>
                      <span
                        className={`text-xs font-medium ${f.up ? "text-green-600 dark:text-green-400" : "text-red-500 dark:text-red-400"}`}
                      >
                        {f.change}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400 hidden sm:inline">{f.label}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    Average {f.label.toLowerCase()} engagement over the last 7 days. The change compares it to the
                    previous 7 days.
                  </p>
                </TooltipContent>
              </UiTooltip>
            ))}
          </div>

          {/* Chart */}
          <div className="w-full h-56 sm:h-60">
            <MemoizedContentChart contentFormats={contentFormats} contentChartData={contentChartData} />
          </div>
        </div>
      )}
    </div>
  );
}
