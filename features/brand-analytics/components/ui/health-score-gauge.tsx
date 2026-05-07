"use client";

import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import type { HealthGrade, TrendDirection } from "@/features/brand-analytics/types/brand-analytics.types";
import { cn } from "@/lib/utils";

const GRADE_CONFIG: Record<HealthGrade, { color: string; bg: string; text: string; glow: string }> = {
  Excellent: {
    color: "#22c55e",
    bg: "bg-emerald-500/10",
    text: "text-emerald-500",
    glow: "shadow-emerald-500/20",
  },
  Good: {
    color: "#3b82f6",
    bg: "bg-blue-500/10",
    text: "text-blue-500",
    glow: "shadow-blue-500/20",
  },
  Fair: {
    color: "#f59e0b",
    bg: "bg-amber-500/10",
    text: "text-amber-500",
    glow: "shadow-amber-500/20",
  },
  "Needs Work": {
    color: "#ef4444",
    bg: "bg-red-500/10",
    text: "text-red-500",
    glow: "shadow-red-500/20",
  },
};

interface HealthScoreGaugeProps {
  score: number;
  grade: HealthGrade;
  trendDirection: TrendDirection;
  className?: string;
}

export function HealthScoreGauge({ score, grade, trendDirection, className }: HealthScoreGaugeProps) {
  const config = GRADE_CONFIG[grade];
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (score / 100) * circumference * 0.75;

  const TrendIcon = trendDirection === "up" ? TrendingUp : trendDirection === "down" ? TrendingDown : Minus;
  const trendColor =
    trendDirection === "up" ? "text-emerald-500" : trendDirection === "down" ? "text-red-500" : "text-muted-foreground";

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div className="relative w-40 h-40">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-[135deg]">
          {/* Background arc */}
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * 0.25}
            className="text-muted-foreground/20"
          />
          {/* Score arc */}
          <motion.circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke={config.color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-4xl font-bold tabular-nums"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {score}
          </motion.span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">out of 100</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span
          className={cn("text-sm font-semibold px-2.5 py-0.5 rounded-full", config.bg, config.text)}
          data-testid="health-grade"
        >
          {grade}
        </span>
        <TrendIcon className={cn("h-4 w-4", trendColor)} />
      </div>
    </div>
  );
}
