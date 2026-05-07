"use client";

import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HealthScoreGauge } from "@/features/brand-analytics/components/ui/health-score-gauge";
import { InfoPopover } from "@/features/brand-analytics/components/ui/info-popover";
import type { HealthScore } from "@/features/brand-analytics/types/brand-analytics.types";
import { cn } from "@/lib/utils";

const SUB_SCORES: {
  key: keyof Pick<
    HealthScore,
    "growthScore" | "engagementScore" | "consistencyScore" | "responsivenessScore" | "contentQualityScore"
  >;
  label: string;
  description: string;
}[] = [
  {
    key: "growthScore",
    label: "Growth",
    description: "Measures follower growth rate across connected platforms over the selected period",
  },
  {
    key: "engagementScore",
    label: "Engagement",
    description: "Measures audience interaction (likes, comments, shares) relative to follower count",
  },
  {
    key: "consistencyScore",
    label: "Consistency",
    description: "Measures how regularly you post content - higher scores mean a steady posting schedule",
  },
  {
    key: "responsivenessScore",
    label: "Responsiveness",
    description: "Measures how quickly you reply to comments and messages",
  },
  {
    key: "contentQualityScore",
    label: "Quality",
    description: "Measures content performance based on engagement rates and reach per post",
  },
];

function getBarColor(score: number): string {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-blue-500";
  if (score >= 40) return "bg-amber-500";
  return "bg-red-500";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  if (score >= 40) return "Fair";
  return "Low";
}

function getScoreBadgeClass(score: number): string {
  if (score >= 80) return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
  if (score >= 60) return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
  if (score >= 40) return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
  return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20";
}

interface HealthScoreSectionProps {
  healthScore: HealthScore;
}

export function HealthScoreSection({ healthScore }: HealthScoreSectionProps) {
  return (
    <Card className="border-border/50" data-testid="health-score-section">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <CardTitle className="text-base font-semibold">Brand Health</CardTitle>
          <InfoPopover
            description="Overall brand health score (0-100) calculated from growth, engagement, consistency, responsiveness, and content quality metrics."
            side="bottom"
            align="start"
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-6">
          <HealthScoreGauge
            score={healthScore.score}
            grade={healthScore.grade}
            trendDirection={healthScore.trendDirection}
          />
          <div className="w-full space-y-3">
            {SUB_SCORES.map(({ key, label, description }, i) => {
              const value = healthScore[key];
              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.6 + i * 0.08 }}
                  className="space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium">{label}</span>
                      <InfoPopover description={description} side="bottom" align="start" iconClassName="h-3 w-3" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn("text-[10px] font-medium border", getScoreBadgeClass(value))}
                      >
                        {getScoreLabel(value)}
                      </Badge>
                      <span className="text-sm font-semibold tabular-nums w-8 text-right">{value}</span>
                    </div>
                  </div>
                  <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted-foreground/20">
                    <motion.div
                      className={cn("h-full rounded-full", getBarColor(value))}
                      initial={{ width: 0 }}
                      animate={{ width: `${value}%` }}
                      transition={{ duration: 0.8, delay: 0.8 + i * 0.1, ease: "easeOut" }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
