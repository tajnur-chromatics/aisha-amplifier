import {
  AlertOctagon,
  AlertTriangle,
  Brain,
  Calendar,
  CheckCircle2,
  Clock,
  EyeOff,
  Frown,
  Heart,
  HeartCrack,
  HelpCircle,
  Inbox,
  Loader2,
  LucideIcon,
  Meh,
  Minus,
  PauseCircle,
  Pencil,
  Smile,
  Sparkles,
  Trash2,
  Wand2,
  XCircle,
} from "lucide-react";
import {
  APIPlatform,
  APISentimentParam,
  APISentimentResponse,
  DateFilterOption,
  ReplyStatus,
  StatusFilter,
} from "../types/aisha-comment-types";

// =============================================
// Filters
// =============================================

export const PLATFORMS: {
  value: APIPlatform;
  disabled?: boolean;
}[] = [
  { value: "Facebook" },
  { value: "Instagram" },
  { value: "TikTok" },
  { value: "X", disabled: true },
  { value: "YouTube", disabled: true },
];

export const SENTIMENTS: {
  value: APISentimentParam;
  label: string;
  emoji: string;
}[] = [
  { value: "strongly positive", label: "Strongly Positive", emoji: "😍" },
  { value: "positive", label: "Positive", emoji: "😊" },
  { value: "neutral", label: "Neutral", emoji: "😐" },
  { value: "mixed", label: "Mixed", emoji: "😕" },
  { value: "negative", label: "Negative", emoji: "😢" },
  { value: "strongly negative", label: "Strongly Negative", emoji: "😡" },
  { value: "Praise", label: "Praise", emoji: "👏" },
  { value: "Unknown", label: "Unknown", emoji: "❓" },
];

export const CONTENT_TYPES: { value: number | null; label: string }[] = [
  { value: null, label: "All" },
  { value: 0, label: "Text" },
  { value: 1, label: "Image" },
  { value: 2, label: "Reel" },
];

export const DATE_RANGES: { value: DateFilterOption; label: string }[] = [
  { value: "all-time", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "last-week", label: "Last Week" },
  { value: "last-month", label: "Last Month" },
  { value: "custom", label: "Custom Range" },
];

export const VALID_STATUS_FILTERS = new Set<StatusFilter>(["Unread", "Awaiting", "AI replied", "Escalated", "Done"]);

// =============================================
// Badges & Status
// =============================================

// Display sentiment type (matches APISentimentResponse but non-null)
export type DisplaySentiment = NonNullable<APISentimentResponse>;

export const SENTIMENT_CONFIG: Record<
  DisplaySentiment,
  {
    icon: LucideIcon;
    label: string;
    className: string;
  }
> = {
  "strongly positive": {
    icon: Heart,
    label: "Strongly Positive",
    className:
      "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700",
  },
  positive: {
    icon: Smile,
    label: "Positive",
    className:
      "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-300 dark:border-green-700",
  },
  neutral: {
    icon: Meh,
    label: "Neutral",
    className:
      "bg-gray-100 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600",
  },
  mixed: {
    icon: Minus,
    label: "Mixed",
    className:
      "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border border-yellow-300 dark:border-yellow-700",
  },
  negative: {
    icon: Frown,
    label: "Negative",
    className:
      "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border border-orange-300 dark:border-orange-700",
  },
  "strongly negative": {
    icon: HeartCrack,
    label: "Strongly Negative",
    className: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-700",
  },
  Praise: {
    icon: Heart,
    label: "Praise",
    className:
      "bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 border border-teal-300 dark:border-teal-700",
  },
  Unknown: {
    icon: HelpCircle,
    label: "Unknown",
    className:
      "bg-gray-100 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 border border-gray-300 dark:border-gray-600",
  },
};

export const REPLY_STATUS_CONFIG: Record<
  ReplyStatus,
  {
    icon: LucideIcon;
    label: string;
    className: string;
  }
> = {
  // Agent pipeline states
  [ReplyStatus.CommentReceived]: {
    icon: Inbox,
    label: "Received",
    className:
      "bg-gray-100 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600",
  },
  [ReplyStatus.Processing]: {
    icon: Loader2,
    label: "Processing",
    className:
      "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-300 dark:border-blue-700",
  },
  [ReplyStatus.Analyzing]: {
    icon: Loader2,
    label: "Analyzing",
    className:
      "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-300 dark:border-blue-700",
  },
  [ReplyStatus.Reasoned]: {
    icon: Brain,
    label: "Reasoned",
    className:
      "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border border-indigo-300 dark:border-indigo-700",
  },
  [ReplyStatus.StrategyDecided]: {
    icon: Brain,
    label: "Strategy Decided",
    className:
      "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border border-indigo-300 dark:border-indigo-700",
  },

  // Terminal states
  [ReplyStatus.ReplyGenerating]: {
    icon: Wand2,
    label: "Generating Reply",
    className:
      "bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 border border-violet-300 dark:border-violet-700",
  },
  [ReplyStatus.AiReplyGenerated]: {
    icon: Sparkles,
    label: "AI Reply Generated",
    className:
      "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border border-purple-300 dark:border-purple-700",
  },
  [ReplyStatus.Scheduled]: {
    icon: Calendar,
    label: "AI Reply Scheduled",
    className:
      "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border border-purple-300 dark:border-purple-700",
  },
  [ReplyStatus.ReplyPublished]: {
    icon: CheckCircle2,
    label: "Replied",
    className:
      "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-300 dark:border-green-700",
  },
  [ReplyStatus.ReplyPublishFailed]: {
    icon: XCircle,
    label: "Reply Failed",
    className: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-700",
  },
  [ReplyStatus.ReplyDeleted]: {
    icon: Trash2,
    label: "Reply Deleted",
    className:
      "bg-slate-100 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-600",
  },

  // User override states
  [ReplyStatus.ReplyEdited]: {
    icon: Pencil,
    label: "Reply Edited",
    className:
      "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700",
  },
  [ReplyStatus.ReplyNotGenerated]: {
    icon: Clock,
    label: "Pending",
    className:
      "bg-gray-100 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600",
  },

  // Agent decision states
  [ReplyStatus.Escalated]: {
    icon: AlertTriangle,
    label: "Escalated",
    className:
      "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border border-orange-300 dark:border-orange-700",
  },
  [ReplyStatus.Ignored]: {
    icon: EyeOff,
    label: "Ignored",
    className:
      "bg-gray-100 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 border border-gray-300 dark:border-gray-600",
  },
  [ReplyStatus.Deferred]: {
    icon: PauseCircle,
    label: "Deferred",
    className:
      "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border border-yellow-300 dark:border-yellow-700",
  },

  // Error state
  [ReplyStatus.AgentFailed]: {
    icon: AlertOctagon,
    label: "Agent Failed",
    className: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-700",
  },
};

// =============================================
// UI Tabs
// =============================================

export const COMMENT_DETAILS_TABS = [
  { value: "context", label: "Context" },
  { value: "sentinel", label: "Sentinel" },
  { value: "history", label: "Interaction history" },
  { value: "ai-insight", label: "AI Insight" },
  { value: "audit", label: "Activity log" },
];

export const COMMENT_TABS: { value: StatusFilter | "All"; label: string }[] = [
  { value: "Unread", label: "Unread" },
  { value: "Awaiting", label: "Awaiting" },
  { value: "AI replied", label: "AI replied" },
  { value: "Escalated", label: "Escalated" },
  { value: "Done", label: "Done" },
  { value: "All", label: "All" },
];

export const QUERY_KEYS_TO_INVALIDATE = [
  "comments-infinite",
  "comments-by-post",
  "interaction-history",
  "comment",
  "comment-audits",
  "comment-counts",
];
