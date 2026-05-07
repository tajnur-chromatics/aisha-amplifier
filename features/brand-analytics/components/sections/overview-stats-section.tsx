"use client";

import { Eye, FileText, Globe, Heart, MessageCircle, Share2, Users, Zap } from "lucide-react";
import { motion } from "motion/react";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { InfoPopover } from "@/features/brand-analytics/components/ui/info-popover";
import { MetricChangeBadge } from "@/features/brand-analytics/components/ui/metric-change-badge";
import type { CombinedAnalytics } from "@/features/brand-analytics/types/brand-analytics.types";
import { cn } from "@/lib/utils";
import { formatCompactNumber } from "@/utils/format";

interface OverviewStatsSectionProps {
  combined: CombinedAnalytics;
  engagementChangePercent?: number;
  className?: string;
}

export function OverviewStatsSection({ combined, engagementChangePercent, className }: OverviewStatsSectionProps) {
  const heroStats = [
    {
      title: "Followers",
      description: "Total people following across all connected platforms",
      value: combined.totalFollowers,
      icon: <Users className="h-5 w-5" />,
      color: "from-blue-500/20 to-blue-600/5 dark:from-blue-500/10 dark:to-blue-600/5",
      iconColor: "text-blue-500",
    },
    {
      title: "Engagement Rate",
      description: "Average (likes + comments) / (followers x posts) across platforms",
      value: combined.overallEngagementRate,
      suffix: "%",
      decimals: 1,
      icon: <Zap className="h-5 w-5" />,
      color: "from-emerald-500/20 to-emerald-600/5 dark:from-emerald-500/10 dark:to-emerald-600/5",
      iconColor: "text-emerald-500",
      change: engagementChangePercent,
    },
    {
      title: "Total Reach",
      description: "Unique accounts that saw your content this period",
      value: combined.totalReach,
      icon: <Eye className="h-5 w-5" />,
      color: "from-violet-500/20 to-violet-600/5 dark:from-violet-500/10 dark:to-violet-600/5",
      iconColor: "text-violet-500",
    },
    {
      title: "Total Posts",
      description: "Posts published during the selected time range",
      value: combined.totalPosts,
      icon: <FileText className="h-5 w-5" />,
      color: "from-orange-500/20 to-orange-600/5 dark:from-orange-500/10 dark:to-orange-600/5",
      iconColor: "text-orange-500",
    },
  ];

  const secondaryStats = [
    {
      title: "Likes",
      description: "Total likes received across all posts in the selected period",
      value: combined.totalLikes,
      icon: <Heart className="h-5 w-5" />,
      color: "from-rose-500/20 to-rose-600/5 dark:from-rose-500/10 dark:to-rose-600/5",
      iconColor: "text-rose-500",
    },
    {
      title: "Comments",
      description: "Total comments received across all posts in the selected period",
      value: combined.totalComments,
      icon: <MessageCircle className="h-5 w-5" />,
      color: "from-sky-500/20 to-sky-600/5 dark:from-sky-500/10 dark:to-sky-600/5",
      iconColor: "text-sky-500",
    },
    {
      title: "Shares",
      description: "Total shares and reposts across all platforms in the selected period",
      value: combined.totalShares,
      icon: <Share2 className="h-5 w-5" />,
      color: "from-amber-500/20 to-amber-600/5 dark:from-amber-500/10 dark:to-amber-600/5",
      iconColor: "text-amber-500",
    },
    {
      title: "Platforms",
      description: "Number of social media accounts currently connected to this brand",
      value: combined.connectedPlatforms,
      icon: <Globe className="h-5 w-5" />,
      color: "from-teal-500/20 to-teal-600/5 dark:from-teal-500/10 dark:to-teal-600/5",
      iconColor: "text-teal-500",
    },
  ];

  return (
    <div className={cn("space-y-3", className)} data-testid="overview-stats-section">
      {/* Hero metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {heroStats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            className={cn(
              "relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br p-5",
              stat.color,
            )}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={cn("rounded-lg bg-background/80 dark:bg-white/5 p-2", stat.iconColor)}>{stat.icon}</div>
              <div className="flex items-center gap-1.5">
                {stat.change !== undefined && <MetricChangeBadge value={stat.change} />}
                <InfoPopover title={stat.title} description={stat.description} />
              </div>
            </div>
            <div className="space-y-1">
              {stat.value !== null ? (
                <p className="text-2xl font-bold tracking-tight">
                  <NumberTicker value={stat.value} decimalPlaces={stat.decimals ?? 0} />
                  {stat.suffix && <span>{stat.suffix}</span>}
                </p>
              ) : (
                <p className="text-2xl font-bold tracking-tight text-muted-foreground">--</p>
              )}
              <p className="text-xs text-muted-foreground font-medium">{stat.title}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Secondary metrics - same card style as hero */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {secondaryStats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 + i * 0.08 }}
            className={cn(
              "relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br p-5",
              stat.color,
            )}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={cn("rounded-lg bg-background/80 dark:bg-white/5 p-2", stat.iconColor)}>{stat.icon}</div>
              <InfoPopover title={stat.title} description={stat.description} />
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold tracking-tight tabular-nums">{formatCompactNumber(stat.value)}</p>
              <p className="text-xs text-muted-foreground font-medium">{stat.title}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
