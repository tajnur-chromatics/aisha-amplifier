import { ActivityType } from "../types";

export const CRITICAL_ACTIVITY_TYPES = [
  ActivityType.PostGuardrailBlocked,
  ActivityType.PostApprovalPending,
  ActivityType.PostPublishFailed,
  ActivityType.CommentMarkedCritical,
  ActivityType.EngagementDropDetected,
];

export const ACTIVITY_FEATURE_MAP = {
  [ActivityType.PostCreated]: "content-studio",
  [ActivityType.PostScheduled]: "content-studio",
  [ActivityType.PostGuardrailBlocked]: "content-studio",
  [ActivityType.PostApprovalPending]: "content-studio",
  [ActivityType.PostPublished]: "content-studio",
  [ActivityType.PostPublishFailed]: "content-studio",
  [ActivityType.CommentBurst]: "engagement-center",
  [ActivityType.CommentMarkedCritical]: "engagement-center",
  [ActivityType.ReplyScheduled]: "engagement-center",
  [ActivityType.AutoReplyBurst]: "engagement-center",
  [ActivityType.EngagementDropDetected]: "content-hub",
  [ActivityType.ConnectionIssue]: "settings",
  [ActivityType.ReplyPublished]: "engagement-center",
  [ActivityType.PeakWindowDetected]: "calendar",
  [ActivityType.BrandCreated]: "overview",
};

export const DASHBOARD_QUERY_KEYS = [
  "dashboardSummary",
  "dashboardBrands",
  "latestAiActivity",
  "recentAiActivity",
  "upcomingAiActivity",
  "pendingDecisions",
] as const;
