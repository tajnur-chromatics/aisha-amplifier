"use client";

import { Heart, MessageCircle, Share2, TriangleAlert, Users, Zap } from "lucide-react";
import { motion } from "motion/react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TOOLTIP_CONTENT_STYLE } from "@/features/brand-analytics/components/ui/chart-tooltip";
import type { PlatformAnalytics } from "@/features/brand-analytics/types/brand-analytics.types";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { formatCompactNumber } from "@/utils/format";

const PLATFORM_CONFIG: Record<string, { logo: React.FC<{ className?: string }>; color: string; gradient: string }> = {
  facebook: { logo: FacebookLogo, color: "#1877F2", gradient: "from-blue-500/10 to-transparent" },
  instagram: { logo: InstagramLogo, color: "#E4405F", gradient: "from-pink-500/10 to-transparent" },
  tiktok: { logo: TikTokLogo, color: "#69C9D0", gradient: "from-teal-500/10 to-transparent" },
};

interface PlatformBreakdownSectionProps {
  platforms: PlatformAnalytics[];
}

export function PlatformBreakdownSection({ platforms }: PlatformBreakdownSectionProps) {
  if (platforms.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <p className="text-muted-foreground text-sm">No connected platforms</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="platform-breakdown-section">
      {platforms.map((platform, i) => {
        const config = PLATFORM_CONFIG[platform.platform.toLowerCase()];
        const Logo = config?.logo;

        const trendData = platform.engagementTrend.map((point) => ({
          date: parseBackendTimestamp(point.date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          value: point.value,
        }));

        return (
          <motion.div
            key={`${platform.platform}-${platform.pageId}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
          >
            <Card className={cn("border-border/50 overflow-hidden")} data-testid={`platform-card-${platform.pageId}`}>
              {/* Gradient header */}
              <div className={cn("h-1 bg-gradient-to-r", config?.gradient ?? "from-primary/20 to-transparent")} />
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2.5">
                  {Logo && (
                    <div className="w-8 h-8 rounded-lg bg-muted/50 dark:bg-white/5 flex items-center justify-center">
                      <Logo className="h-4.5 w-4.5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <CardTitle className="text-sm font-semibold truncate">{platform.pageName}</CardTitle>
                    <p className="text-[11px] text-muted-foreground capitalize">{platform.platform}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {platform.insightsFetchFailed && (
                  <Alert variant="destructive" className="py-2 text-xs">
                    <TriangleAlert className="h-3.5 w-3.5" />
                    <AlertDescription>{platform.insightsError || "Failed to fetch insights"}</AlertDescription>
                  </Alert>
                )}

                {/* Metrics grid */}
                <div className="grid grid-cols-3 gap-x-4 gap-y-3">
                  <Metric
                    icon={<Users />}
                    label="Followers"
                    value={platform.followerCount !== null ? formatCompactNumber(platform.followerCount) : "--"}
                  />
                  <Metric icon={<Heart />} label="Likes" value={formatCompactNumber(platform.totalLikes)} />
                  <Metric
                    icon={<MessageCircle />}
                    label="Comments"
                    value={formatCompactNumber(platform.totalComments)}
                  />
                  <Metric icon={<Share2 />} label="Shares" value={formatCompactNumber(platform.totalShares)} />
                  <Metric icon={<Zap />} label="Eng. Rate" value={`${platform.engagementRate.toFixed(1)}%`} />
                  <Metric label="Posts" value={platform.totalPosts.toString()} />
                </div>

                {/* Sparkline */}
                {trendData.length > 1 && (
                  <div className="h-20 -mx-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendData}>
                        <defs>
                          <linearGradient id={`gradient-${platform.pageId}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={config?.color ?? "#8884d8"} stopOpacity={0.2} />
                            <stop offset="100%" stopColor={config?.color ?? "#8884d8"} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="date" hide />
                        <YAxis hide />
                        <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke={config?.color ?? "#8884d8"}
                          fill={`url(#gradient-${platform.pageId})`}
                          strokeWidth={1.5}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {/* Content Type Breakdown */}
                {platform.contentTypeBreakdown.length > 0 && (
                  <div className="pt-3 border-t border-border/30">
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {platform.contentTypeBreakdown.map((ct) => (
                        <span key={ct.contentType} className="text-xs text-muted-foreground">
                          <span className="font-medium text-foreground">{ct.postCount}</span> {ct.contentType}
                          <span className="text-muted-foreground/60"> ({ct.percentOfTotal}%)</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}

function Metric({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-1 text-muted-foreground mb-0.5">
        {icon && <span className="[&>svg]:h-3 [&>svg]:w-3">{icon}</span>}
        <span className="text-[11px]">{label}</span>
      </div>
      <p className="text-sm font-semibold tabular-nums">{value}</p>
    </div>
  );
}
