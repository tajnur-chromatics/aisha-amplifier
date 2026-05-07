"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useContentHubAnalyticsHistory } from "@/features/content-hub/hooks/use-content-hub-analytics";
import { HistoryType, PlatformType } from "@/features/content-hub/types/content-hub-analytics.types";
import { parseBackendTimestamp } from "@/utils/date";
import { EngagementTimelineChartSkeleton } from "./engagement-timeline-chart-skeleton";

interface EngagementTimelineChartProps {
  analyticsId: number;
  platformType: PlatformType;
  historyType: HistoryType;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: {
      label: string;
      engagementRate: number;
    };
  }>;
}

interface CappedBarShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

const CappedBar = ({ x = 0, y = 0, width = 0, height = 0 }: CappedBarShapeProps) => {
  if (height <= 0 || width <= 0) return null;
  const capHeight = 1.5;
  return (
    <g>
      {/* Soft body with top-to-bottom fade */}
      <rect
        x={x}
        y={y + capHeight}
        width={width}
        height={Math.max(height - capHeight, 0)}
        fill="url(#barBodyFade)"
        rx={2}
      />
      {/* Solid top cap - full width, thinner */}
      <rect x={x} y={y} width={width} height={capHeight} fill="#EF4444" />
    </g>
  );
};

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1F263E] text-white px-3 py-2 rounded-lg shadow-lg">
        <p className="text-sm font-medium">Engagement: {payload[0].value.toLocaleString()}</p>
        <p className="text-xs text-gray-300">{payload[0].payload.label}</p>
      </div>
    );
  }
  return null;
};

// Format time labels based on history type (uses parseBackendTimestamp for UTC to local conversion)
const formatTimeLabel = (dateStr: string | null, type: HistoryType): string => {
  if (!dateStr) return "";
  const date = parseBackendTimestamp(dateStr);
  switch (type) {
    case HistoryType.Daily:
      // 3h intervals for today
      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        hour12: true,
      });
    case HistoryType.Weekly:
      return date.toLocaleDateString("en-US", { weekday: "short" });
    case HistoryType.Monthly:
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    default:
      return "";
  }
};

export function EngagementTimelineChart({ analyticsId, platformType, historyType }: EngagementTimelineChartProps) {
  // Fetch history data using the history API
  const { history, isLoading } = useContentHubAnalyticsHistory(analyticsId, {
    platformType,
    historyType,
  });

  // Transform history data for chart - plot each point (no cumulation)
  const chartData = history
    .filter((item) => item.createdAt != null)
    .sort((a, b) => parseBackendTimestamp(a.createdAt!).getTime() - parseBackendTimestamp(b.createdAt!).getTime())
    .map((item) => ({
      label: formatTimeLabel(item.createdAt, historyType),
      engagementRate: item.engagementRate ?? 0,
    }));

  if (isLoading) return <EngagementTimelineChartSkeleton />;

  return (
    <div className="rounded-xl bg-white/50 dark:bg-white/5 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium">Engagement Timeline</h3>
      </div>
      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
            barCategoryGap={0}
            barGap={0}
          >
            <defs>
              <linearGradient id="barBodyFade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EF4444" stopOpacity={0.18} />
                <stop offset="60%" stopColor="#EF4444" stopOpacity={0.04} />
                <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#E5E7EB" strokeDasharray="0" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#9CA3AF" }} dy={10} />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "#9CA3AF" }}
              dx={-10}
              tickFormatter={(value) => {
                if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
                return value.toString().padStart(2, "0");
              }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "transparent" }} />
            <Bar
              dataKey="engagementRate"
              shape={(props: unknown) => <CappedBar {...(props as CappedBarShapeProps)} />}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
