import type React from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import YoutubeLogo from "@/assets/logos/youtube";
import CalenderBlur from "@/assets/icons/icons-v2/calender-blur";
import ChartBlur from "@/assets/icons/icons-v2/chart-blur";
import SettingsBlur from "@/assets/icons/icons-v2/settings-blur";
import MessageBlur from "@/assets/icons/icons-v2/message-blur";
import { ActivityCategory, ActivityType } from "@/features/dashboard/types";
import type { DashboardActivity } from "@/features/dashboard/types";

export const CONTENT_COLORS = [
  "#ef4444",
  "#3b82f6",
  "#f59e0b",
  "#22c55e",
  "#8b5cf6",
  "#ec4899",
];

export const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  Facebook: <FacebookLogo className="w-5 h-5" />,
  Instagram: <InstagramLogo className="w-5 h-5" />,
  TikTok: <TikTokLogo className="w-5 h-5" />,
  YouTube: <YoutubeLogo className="w-5 h-5" />,
};

export function getActivityIcon(activity: DashboardActivity): React.ReactNode {
  if (activity.activityCategory === ActivityCategory.Analytics) {
    return <ChartBlur className="w-6 h-6" />;
  }
  if (activity.activityCategory === ActivityCategory.System) {
    return <SettingsBlur className="w-6 h-6" />;
  }
  switch (activity.activityType) {
    case ActivityType.PostScheduled:
    case ActivityType.PostPublished:
      return <CalenderBlur className="w-6 h-6" />;
    case ActivityType.AutoReplyBurst:
    case ActivityType.CommentMarkedCritical:
    case ActivityType.ReplyScheduled:
      return <MessageBlur className="w-6 h-6" />;
    case ActivityType.EngagementDropDetected:
      return <ChartBlur className="w-6 h-6" />;
    case ActivityType.ConnectionIssue:
      return <SettingsBlur className="w-6 h-6" />;
    default:
      return <CalenderBlur className="w-6 h-6" />;
  }
}

export function getPlatformIcon(
  platform: string,
  size = "w-3.5 h-3.5",
): React.ReactNode {
  switch (platform.toLowerCase()) {
    case "facebook":
      return <FacebookLogo className={size} />;
    case "instagram":
      return <InstagramLogo className={size} />;
    case "tiktok":
      return <TikTokLogo className={size} />;
    case "youtube":
      return <YoutubeLogo className={size} />;
    default:
      return null;
  }
}
