"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { PerformanceCard } from "../types";

const COLOR_MAP = {
  green: {
    gradient: "from-transparent via-emerald-500 to-transparent",
    lightStroke: "#059669", // emerald-600
    darkStroke: "#34d399", // emerald-400
  },
  purple: {
    gradient: "from-transparent via-violet-500 to-transparent",
    lightStroke: "#7c3aed", // violet-600
    darkStroke: "#a78bfa", // violet-400
  },
  amber: {
    gradient: "from-transparent via-amber-500 to-transparent",
    lightStroke: "#d97706", // amber-600
    darkStroke: "#fbbf24", // amber-400
  },
  red: {
    gradient: "from-transparent via-red-500 to-transparent",
    lightStroke: "#dc2626", // red-600
    darkStroke: "#ef4444", // red-500
  },
} as const;

// Fallback decorative paths when no real data
const FALLBACK_PATHS = [
  "0,24 10,20 20,22 30,14 40,16 50,8 64,4",
  "0,20 12,18 24,22 36,12 48,14 64,6",
  "0,8 12,10 24,6 36,14 48,12 64,18",
  "0,22 12,18 24,20 36,10 48,6 64,2",
];

const SVG_WIDTH = 64;
const SVG_HEIGHT = 28;
const PADDING = 2;

/** Convert normalized 0–1 points to SVG polyline points string */
function toPolylinePoints(points: number[]): string {
  if (points.length < 2) return "";
  const usableHeight = SVG_HEIGHT - PADDING * 2;
  return points
    .map((val, i) => {
      const x = (i / (points.length - 1)) * SVG_WIDTH;
      const y = PADDING + (1 - val) * usableHeight;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

interface PerformanceStripProps {
  cards: PerformanceCard[];
}

export function PerformanceStrip({ cards }: PerformanceStripProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3" data-testid="performance-strip">
      {cards.map((card, index) => {
        const colors = COLOR_MAP[card.color] ?? COLOR_MAP.green;
        const hasRealSparkline = card.sparklinePoints && card.sparklinePoints.length >= 2;
        const polylinePoints = hasRealSparkline
          ? toPolylinePoints(card.sparklinePoints!)
          : (FALLBACK_PATHS[index] ?? FALLBACK_PATHS[0]);

        return (
          <div
            key={card.label}
            className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
            data-testid={`perf-card-${card.label.toLowerCase().replace(/\s+/g, "-")}`}
          >
            {/* Top gradient border */}
            <div className={cn("absolute top-0 left-0 right-0 h-px bg-gradient-to-r", colors.gradient)} />

            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">{card.label}</div>

            <div className="text-2xl md:text-[28px] font-bold tracking-tight text-foreground">{card.value}</div>

            {card.delta && (
              <div
                className={cn(
                  "text-xs font-semibold mt-1",
                  card.isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-500",
                )}
              >
                {card.delta}
              </div>
            )}

            {/* Sparkline with tooltip — dual strokes for light/dark contrast */}
            <Tooltip>
              <TooltipTrigger asChild>
                <svg
                  className="absolute bottom-2 right-3 opacity-30 group-hover:opacity-50 transition-opacity cursor-help"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                >
                  <polyline
                    className="dark:hidden"
                    points={polylinePoints}
                    fill="none"
                    stroke={colors.lightStroke}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <polyline
                    className="hidden dark:block"
                    points={polylinePoints}
                    fill="none"
                    stroke={colors.darkStroke}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                Based on last 7 days activity
              </TooltipContent>
            </Tooltip>
          </div>
        );
      })}
    </div>
  );
}
