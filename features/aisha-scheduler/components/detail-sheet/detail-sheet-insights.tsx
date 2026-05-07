"use client";

import {
  Check,
  ChevronDown,
  Flame,
  Heart,
  Info,
  Lightbulb,
  MessageSquare,
  Minus,
  Smile,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import aiIcon from "@/assets/icons/content-studio/ai.svg";
import calendarIcon from "@/assets/icons/content-studio/calendar.svg";
import goalIcon from "@/assets/icons/content-studio/goal.svg";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type {
  CaptionCheck,
  SemanticCompleteness,
  SentimentAnalysis,
  UserBaseline,
} from "@/features/aisha-scheduler/types";
import { cn } from "@/lib/utils";

// =====================================================================
// PROPS & SHARED
// =====================================================================

interface DetailSheetInsightsProps {
  isPublished: boolean;
  dateString: string;
  timeString: string;
  postSentiment?: string | null;
  aiConfidence?: number | null;
  sentimentJson: SentimentAnalysis | null;
}

const card = "bg-[#f9f9f9] dark:bg-muted rounded-xl p-4 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]";

function InfoPopover({ title, text }: { title: string; text: string }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="More information"
          data-testid="info-popover-trigger"
          className="text-muted-foreground/50 hover:text-primary transition-colors cursor-pointer"
        >
          <Info className="h-3.5 w-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent side="bottom" className="w-72 text-sm">
        <p className="font-semibold text-primary mb-1">{title}</p>
        <p className="text-muted-foreground leading-relaxed">{text}</p>
      </PopoverContent>
    </Popover>
  );
}

// =====================================================================
// SCHEDULE CARD
// =====================================================================

function ScheduleCard({
  isPublished,
  dateString,
  timeString,
}: {
  isPublished: boolean;
  dateString: string;
  timeString: string;
}) {
  return (
    <div className={cn(card, "space-y-2")}>
      <div className="flex items-center gap-2.5">
        <Image src={calendarIcon} alt="" width={18} height={18} />
        <span className="text-[14px] font-semibold text-[#4e566d] dark:text-muted-foreground leading-[1.2]">
          {isPublished ? "Published At" : "Scheduled Time"}
        </span>
      </div>
      <p className="text-[16px] font-semibold text-[#20263a] dark:text-primary leading-[1.2]">{dateString}</p>
      <p className="text-[14px] font-medium text-[#4e566d] dark:text-muted-foreground leading-[1.2]">{timeString}</p>
    </div>
  );
}

// =====================================================================
// LEGACY LAYOUT (old posts without captionCheck)
// =====================================================================

function LegacyInsights({
  postSentiment,
  aiConfidence,
  sentimentJson,
}: {
  postSentiment?: string | null;
  aiConfidence?: number | null;
  sentimentJson: SentimentAnalysis | null;
}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className={cn(card, "space-y-2")}>
          <div className="flex items-center gap-2">
            <Image src={goalIcon} alt="" width={16} height={17} />
            <span className="text-[14px] font-semibold text-[#4e566d] dark:text-muted-foreground leading-[1.2]">
              Sentiment
            </span>
            {sentimentJson?.whySentiment && (
              <InfoPopover title="Why this sentiment?" text={sentimentJson.whySentiment} />
            )}
          </div>
          <p className="text-[16px] font-semibold text-[#20263a] dark:text-primary leading-[1.2] capitalize">
            {postSentiment || "N/A"}
          </p>
        </div>
        <div className={cn(card, "space-y-2")}>
          <div className="flex items-center gap-2">
            <Image src={aiIcon} alt="" width={16} height={14} />
            <span className="text-[14px] font-semibold text-[#4e566d] dark:text-muted-foreground leading-[1.2]">
              AI Confidence
            </span>
            {sentimentJson?.whyScore && <InfoPopover title="Why this score?" text={sentimentJson.whyScore} />}
          </div>
          <p className="text-[16px] font-semibold text-[#20263a] dark:text-primary leading-[1.2]">
            {aiConfidence != null ? `${aiConfidence}%` : "N/A"}
          </p>
        </div>
      </div>
      {sentimentJson && (
        <div className="grid grid-cols-2 gap-3">
          {sentimentJson.emotion && (
            <div className={cn(card, "space-y-2")}>
              <div className="flex items-center gap-2">
                <Smile className="h-4 w-4 text-amber-500" />
                <span className="text-[14px] font-semibold text-[#4e566d] dark:text-muted-foreground leading-[1.2]">
                  Emotion
                </span>
                {sentimentJson.whyEmotion && <InfoPopover title="Why this emotion?" text={sentimentJson.whyEmotion} />}
              </div>
              <p className="text-[16px] font-semibold text-[#20263a] dark:text-primary leading-[1.2] capitalize">
                {sentimentJson.emotion}
              </p>
            </div>
          )}
          {sentimentJson.score != null && (
            <div className={cn(card, "space-y-2")}>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-500" />
                <span className="text-[14px] font-semibold text-[#4e566d] dark:text-muted-foreground leading-[1.2]">
                  Score
                </span>
                {sentimentJson.whyEngagementScore && (
                  <InfoPopover title="Why this score?" text={sentimentJson.whyEngagementScore} />
                )}
              </div>
              <p className="text-[16px] font-semibold text-[#20263a] dark:text-primary leading-[1.2]">
                {(sentimentJson.score * 100).toFixed(0)}%
              </p>
            </div>
          )}
        </div>
      )}
    </>
  );
}

// =====================================================================
// NEW LAYOUT
// =====================================================================

// --- 1. PREDICTION VERDICT ---

const VERDICT_CONFIG = {
  above_average: {
    headline: "Looking strong",
    sub: "This post is set to outperform your usual content.",
    Icon: Flame,
    accent: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-100 dark:bg-emerald-500/15",
    bar: "bg-emerald-500 dark:bg-emerald-400",
    topLine: "bg-emerald-500",
    glow: "shadow-[0_2px_12px_-2px_rgba(16,185,129,0.18)] dark:shadow-[0_2px_12px_-2px_rgba(52,211,153,0.12)]",
  },
  average: {
    headline: "On track",
    sub: "Expected to perform in line with your average.",
    Icon: TrendingUp,
    accent: "text-blue-600 dark:text-blue-400",
    iconBg: "bg-blue-100 dark:bg-blue-500/15",
    bar: "bg-blue-500 dark:bg-blue-400",
    topLine: "bg-blue-500",
    glow: "shadow-[0_2px_12px_-2px_rgba(59,130,246,0.18)] dark:shadow-[0_2px_12px_-2px_rgba(96,165,250,0.12)]",
  },
  below_average: {
    headline: "Needs attention",
    sub: "This post may underperform. See suggestions below.",
    Icon: TrendingDown,
    accent: "text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-100 dark:bg-amber-500/15",
    bar: "bg-amber-500 dark:bg-amber-400",
    topLine: "bg-amber-500",
    glow: "shadow-[0_2px_12px_-2px_rgba(245,158,11,0.18)] dark:shadow-[0_2px_12px_-2px_rgba(251,191,36,0.12)]",
  },
} as const;

function PredictionVerdict({
  prediction,
  confidence,
  captionCheck,
}: {
  prediction: string;
  confidence: string | null;
  captionCheck: CaptionCheck;
}) {
  const v = VERDICT_CONFIG[prediction as keyof typeof VERDICT_CONFIG] ?? VERDICT_CONFIG.average;
  const ratio = captionCheck.checksTotal > 0 ? captionCheck.checksPassed / captionCheck.checksTotal : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn("relative rounded-xl overflow-hidden", card, v.glow)}
      data-testid="prediction-verdict"
    >
      <div className={cn("absolute top-0 inset-x-0 h-[3px]", v.topLine)} />

      <div className="pt-1 space-y-4">
        {/* Headline */}
        <div className="flex items-start gap-3">
          <div className={cn("flex items-center justify-center h-10 w-10 rounded-xl shrink-0", v.iconBg)}>
            <v.Icon className={cn("h-5 w-5", v.accent)} />
          </div>
          <div>
            <h3 className={cn("text-[17px] font-bold leading-[1.3]", v.accent)}>{v.headline}</h3>
            <p className="mt-0.5 text-[13px] text-[#4e566d] dark:text-muted-foreground leading-[1.4]">{v.sub}</p>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 pt-1 border-t border-black/[0.04] dark:border-white/[0.06]">
          {/* Caption score with bar */}
          <div className="flex-1">
            <p className="text-[11px] font-medium text-[#4e566d] dark:text-muted-foreground mb-1.5 uppercase tracking-wide">
              Caption score
            </p>
            <div className="flex items-center gap-2">
              <span className={cn("text-[15px] font-bold tabular-nums", v.accent)}>
                {captionCheck.checksPassed}/{captionCheck.checksTotal}
              </span>
              <div className="flex-1 h-1.5 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                <motion.div
                  className={cn("h-full rounded-full", v.bar)}
                  initial={{ width: 0 }}
                  animate={{ width: `${(ratio * 100).toFixed(0)}%` }}
                  transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
                />
              </div>
            </div>
          </div>

          {/* Confidence */}
          {confidence && (
            <div>
              <p className="text-[11px] font-medium text-[#4e566d] dark:text-muted-foreground mb-1.5 uppercase tracking-wide">
                Confidence
              </p>
              <div className="flex items-center gap-1">
                {(["low", "medium", "high"] as const).map((level) => (
                  <div
                    key={level}
                    className={cn(
                      "h-2 w-4 rounded-sm",
                      ["low", "medium", "high"].indexOf(confidence) >= ["low", "medium", "high"].indexOf(level)
                        ? v.bar
                        : "bg-black/5 dark:bg-white/10",
                    )}
                  />
                ))}
                <span className="ml-1 text-[13px] font-semibold text-[#20263a] dark:text-primary capitalize">
                  {confidence}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// --- 2. SENTIMENT + EMOTION (clear 2-col cards) ---

function SentimentCards({
  sentiment,
  emotion,
  whySentiment,
  whyEmotion,
}: {
  sentiment: string;
  emotion: string;
  whySentiment: string;
  whyEmotion: string;
}) {
  if (!sentiment && !emotion) return null;

  return (
    <div className="grid grid-cols-2 gap-3">
      {sentiment && (
        <div className={cn(card, "space-y-2")}>
          <div className="flex items-center gap-2">
            <Image src={goalIcon} alt="" width={16} height={17} />
            <span className="text-[14px] font-semibold text-[#4e566d] dark:text-muted-foreground leading-[1.2]">
              Sentiment
            </span>
            {whySentiment && <InfoPopover title="Sentiment" text={whySentiment} />}
          </div>
          <p className="text-[16px] font-semibold text-[#20263a] dark:text-primary leading-[1.2] capitalize">
            {sentiment}
          </p>
        </div>
      )}
      {emotion && (
        <div className={cn(card, "space-y-2")}>
          <div className="flex items-center gap-2">
            <Smile className="h-4 w-4 text-amber-500" />
            <span className="text-[14px] font-semibold text-[#4e566d] dark:text-muted-foreground leading-[1.2]">
              Emotion
            </span>
            {whyEmotion && <InfoPopover title="Emotion" text={whyEmotion} />}
          </div>
          <p className="text-[16px] font-semibold text-[#20263a] dark:text-primary leading-[1.2] capitalize">
            {emotion}
          </p>
        </div>
      )}
    </div>
  );
}

// --- 3. SUGGESTIONS (always visible, prominent) ---

function SuggestionsCard({ items }: { items: string[] }) {
  return (
    <div className={cn(card, "space-y-3")} data-testid="suggestions">
      <div className="flex items-center gap-2">
        <Lightbulb className="h-4 w-4 text-amber-500" />
        <span className="text-[14px] font-semibold text-[#20263a] dark:text-primary leading-[1.2]">How to improve</span>
      </div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div
            key={`${i}-${item}`}
            className="flex gap-3 p-3 rounded-lg bg-amber-50/60 dark:bg-amber-500/[0.06] border border-amber-200/50 dark:border-amber-500/10"
          >
            <Zap className="h-4 w-4 mt-0.5 shrink-0 text-amber-500 dark:text-amber-400" />
            <p className="text-[13px] font-medium text-[#20263a] dark:text-primary/90 leading-[1.5]">{item}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- 4. CAPTION BREAKDOWN ---

interface CheckItem {
  label: string;
  status: "pass" | "warn" | "na";
  detail?: React.ReactNode;
  tooltip?: string;
}

function getHashtagDetail(cc: CaptionCheck): React.ReactNode {
  if (!cc.hasHashtags) return "No hashtags found. Add relevant hashtags to increase reach";
  if (cc.hashtagVerdict === "good") return `${cc.hashtagCount}`;
  const verdict = cc.hashtagVerdict.replace(/_/g, " ");
  return `${cc.hashtagCount} hashtags found - ${verdict}`;
}

function getCaptionItems(cc: CaptionCheck): CheckItem[] {
  const hookLabel = cc.hookType && cc.hookType !== "none" ? cc.hookType.replace(/_/g, " ") : null;
  return [
    {
      label: "Hook",
      status: hookLabel ? "pass" : "warn",
      detail: hookLabel ?? "Hook is not present. Start with a hook to grab attention",
      tooltip: hookLabel ? `Hook is present (${hookLabel})` : undefined,
    },
    {
      label: "CTA",
      status: cc.hasCta ? "pass" : "warn",
      detail: cc.hasCta ? undefined : "No call-to-action found. Add one to boost engagement",
      tooltip: cc.hasCta ? "Call-to-action is present" : undefined,
    },
    {
      label: "Hashtags",
      status: cc.hasHashtags ? (cc.hashtagVerdict === "good" ? "pass" : "warn") : "warn",
      detail: getHashtagDetail(cc),
      tooltip:
        cc.hasHashtags && cc.hashtagVerdict === "good" ? `${cc.hashtagCount} relevant hashtags found` : undefined,
    },
    {
      label: "Emojis",
      status: cc.hasEmojis ? "pass" : "warn",
      detail: cc.hasEmojis ? undefined : "No emojis found. Add emojis to make your caption stand out",
      tooltip: cc.hasEmojis ? "Emojis are present" : undefined,
    },
    {
      label: "Length",
      status: cc.lengthScore === "good" ? "pass" : "warn",
      detail:
        cc.lengthScore === "good"
          ? undefined
          : cc.lengthScore === "too_long"
            ? "Caption is too long. Try shortening it for better engagement"
            : "Caption is too short. Add more detail to improve reach",
      tooltip: cc.lengthScore === "good" ? "Caption length is good" : undefined,
    },
    {
      label: "Question",
      status: cc.hasQuestion ? "pass" : "warn",
      detail: cc.hasQuestion ? undefined : "No question found. Ask one to spark conversation",
      tooltip: cc.hasQuestion ? "Question is present to drive engagement" : undefined,
    },
    {
      label: "Media",
      status: cc.mediaScore ? (cc.mediaScore === "weak" ? "warn" : "pass") : "na",
      detail: cc.mediaScore
        ? cc.mediaScore === "weak"
          ? "Weak media quality. Consider using stronger visuals"
          : undefined
        : "N/A",
      tooltip: cc.mediaScore
        ? cc.mediaScore !== "weak"
          ? "Media quality is strong"
          : undefined
        : "Media score is not available",
    },
  ];
}

function CaptionBreakdownCard({ captionCheck }: { captionCheck: CaptionCheck }) {
  const items = getCaptionItems(captionCheck);
  const warnings = items.filter((i) => i.status === "warn");
  const passed = items.filter((i) => i.status === "pass");
  const na = items.filter((i) => i.status === "na");

  // When has_engagement is true, all items render as chips (no amber rows)
  if (captionCheck.hasEngagement) {
    const greenItems = items.filter((i) => i.status === "pass");
    const grayItems = items.filter((i) => i.status === "warn" || i.status === "na");
    return (
      <div className={cn(card, "space-y-3")} data-testid="caption-breakdown">
        <span className="text-[14px] font-semibold text-[#20263a] dark:text-primary leading-[1.2]">
          Caption breakdown
        </span>
        <div className="flex flex-wrap gap-2">
          {greenItems.map((item) => (
            <Tooltip key={item.label}>
              <TooltipTrigger asChild>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/[0.08] border border-emerald-200/50 dark:border-emerald-500/15 text-[13px] font-medium text-emerald-700 dark:text-emerald-400 cursor-default">
                  <Check className="h-3.5 w-3.5" />
                  {item.label}
                </span>
              </TooltipTrigger>
              {item.tooltip && (
                <TooltipContent>
                  <p>{item.tooltip}</p>
                </TooltipContent>
              )}
            </Tooltip>
          ))}
          {grayItems.map((item) => (
            <Tooltip key={item.label}>
              <TooltipTrigger asChild>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-100/80 dark:bg-white/[0.04] text-[13px] font-medium text-[#4e566d]/50 dark:text-muted-foreground/40 cursor-default">
                  <Minus className="h-3.5 w-3.5" />
                  {item.label}
                </span>
              </TooltipTrigger>
              {item.tooltip && (
                <TooltipContent>
                  <p>{item.tooltip}</p>
                </TooltipContent>
              )}
            </Tooltip>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(card, "space-y-3")} data-testid="caption-breakdown">
      <span className="text-[14px] font-semibold text-[#20263a] dark:text-primary leading-[1.2]">
        Caption breakdown
      </span>

      {/* Warnings - full rows with emphasis */}
      {warnings.length > 0 && (
        <div className="space-y-1.5">
          {warnings.map((item) => (
            <div
              key={item.label}
              className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg bg-amber-50 dark:bg-amber-500/[0.08] border border-amber-200/50 dark:border-amber-500/15"
            >
              <TriangleAlert className="h-4 w-4 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="text-[13px] font-semibold text-amber-700 dark:text-amber-400">{item.label}</span>
                {item.detail && (
                  <p className="text-[12px] font-medium text-amber-600/70 dark:text-amber-400/60 mt-0.5">
                    {item.detail}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Passed - compact pills */}
      {passed.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {passed.map((item) => (
            <Tooltip key={item.label}>
              <TooltipTrigger asChild>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/[0.08] border border-emerald-200/50 dark:border-emerald-500/15 text-[13px] font-medium text-emerald-700 dark:text-emerald-400 cursor-default">
                  <Check className="h-3.5 w-3.5" />
                  {item.label}
                  {item.detail && (
                    <span className="text-emerald-600/60 dark:text-emerald-400/50 text-[12px]">{item.detail}</span>
                  )}
                </span>
              </TooltipTrigger>
              {item.tooltip && (
                <TooltipContent>
                  <p>{item.tooltip}</p>
                </TooltipContent>
              )}
            </Tooltip>
          ))}
        </div>
      )}

      {/* N/A - muted pills */}
      {na.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {na.map((item) => (
            <Tooltip key={item.label}>
              <TooltipTrigger asChild>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-100/80 dark:bg-white/[0.04] text-[13px] font-medium text-[#4e566d]/50 dark:text-muted-foreground/40 cursor-default">
                  <Minus className="h-3.5 w-3.5" />
                  {item.label}
                </span>
              </TooltipTrigger>
              {item.tooltip && (
                <TooltipContent>
                  <p>{item.tooltip}</p>
                </TooltipContent>
              )}
            </Tooltip>
          ))}
        </div>
      )}
    </div>
  );
}

// --- 5. BRAND ALIGNMENT ---

const BRAND_CONFIG = {
  strong: { label: "Strong brand alignment", color: "text-emerald-600 dark:text-emerald-400" },
  adequate: { label: "Partial brand alignment", color: "text-amber-600 dark:text-amber-400" },
  weak: { label: "Weak brand alignment", color: "text-red-600 dark:text-red-400" },
} as const;

function BrandAlignmentCard({ data }: { data: SemanticCompleteness }) {
  const config = BRAND_CONFIG[data.verdict as keyof typeof BRAND_CONFIG] ?? BRAND_CONFIG.adequate;

  return (
    <div className={cn(card, "space-y-3")} data-testid="brand-alignment">
      <div className="flex items-center justify-between">
        <span className={cn("text-[14px] font-semibold leading-[1.2]", config.color)}>{config.label}</span>
        {data.reason && <InfoPopover title="Brand alignment" text={data.reason} />}
      </div>
      {(data.coveredTopics.length > 0 || data.missingTopics.length > 0) && (
        <div className="flex flex-wrap gap-2">
          {data.coveredTopics.map((t) => (
            <span
              key={`covered-${t}`}
              className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-[13px] font-medium text-emerald-700 dark:text-emerald-400"
            >
              {t}
            </span>
          ))}
          {data.missingTopics.map((t) => (
            <span
              key={`missing-${t}`}
              className="px-2.5 py-1 rounded-lg bg-red-50 dark:bg-red-500/10 text-[13px] font-medium text-red-600 dark:text-red-400 line-through decoration-red-400/40"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// --- 6. PERFORMANCE FACTORS (collapsible) ---

function PerformanceFactorsCard({ items }: { items: string[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn(card)} data-testid="performance-factors">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 w-full cursor-pointer"
        data-testid="performance-factors-trigger"
      >
        <span className="text-[14px] font-semibold text-[#4e566d] dark:text-muted-foreground leading-[1.2]">
          Why this prediction
        </span>
        <ChevronDown
          className={cn(
            "ml-auto h-4 w-4 text-[#4e566d]/50 dark:text-muted-foreground/40 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <ul className="pt-3 space-y-2.5">
              {items.map((item, i) => (
                <li
                  key={`${i}-${item}`}
                  className="flex gap-2.5 text-[13px] font-medium text-[#20263a] dark:text-primary/90 leading-[1.5]"
                >
                  <span className="shrink-0 mt-[7px] h-1.5 w-1.5 rounded-full bg-[#4e566d]/40 dark:bg-muted-foreground/30" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- 7. BASELINE ---

function BaselineCard({ data }: { data: UserBaseline }) {
  return (
    <div
      className="flex items-center justify-center gap-4 px-4 py-3 rounded-xl bg-[#f4f4f5] dark:bg-white/[0.03] border border-dashed border-[#d4d4d8] dark:border-white/10"
      data-testid="user-baseline"
    >
      <span className="text-[12px] font-medium text-[#4e566d] dark:text-muted-foreground">
        Based on {data.totalPostsAnalyzed} posts
      </span>
      <span className="flex items-center gap-1.5">
        <Heart className="h-3.5 w-3.5 text-rose-400" />
        <span className="text-[13px] font-semibold text-[#20263a] dark:text-primary tabular-nums">
          {data.medianLikes.toLocaleString()}
        </span>
      </span>
      <span className="flex items-center gap-1.5">
        <MessageSquare className="h-3.5 w-3.5 text-blue-400" />
        <span className="text-[13px] font-semibold text-[#20263a] dark:text-primary tabular-nums">
          {data.medianComments.toLocaleString()}
        </span>
      </span>
    </div>
  );
}

// =====================================================================
// NEW INSIGHTS LAYOUT
// =====================================================================

function NewInsights({
  sentimentJson,
  postSentiment,
}: {
  sentimentJson: SentimentAnalysis;
  postSentiment?: string | null;
}) {
  const cc = sentimentJson.captionCheck!;

  return (
    <>
      {/* 1. Prediction verdict - the hero */}
      {sentimentJson.relativePrediction && (
        <PredictionVerdict
          prediction={sentimentJson.relativePrediction}
          confidence={sentimentJson.confidence}
          captionCheck={cc}
        />
      )}

      {/* 2. Sentiment + Emotion - clear 2-col cards */}
      <SentimentCards
        sentiment={postSentiment || sentimentJson.sentiment}
        emotion={sentimentJson.emotion}
        whySentiment={sentimentJson.whySentiment}
        whyEmotion={sentimentJson.whyEmotion}
      />

      {/* 3. Suggestions - always visible, prominent */}
      {sentimentJson.suggestedChanges.length > 0 && <SuggestionsCard items={sentimentJson.suggestedChanges} />}

      {/* 4. Caption breakdown - warnings highlighted, passes as pills */}
      <CaptionBreakdownCard captionCheck={cc} />

      {/* 5. Brand alignment */}
      {sentimentJson.semanticCompleteness && <BrandAlignmentCard data={sentimentJson.semanticCompleteness} />}

      {/* 6. Why this prediction - collapsible */}
      {sentimentJson.performanceFactors.length > 0 && (
        <PerformanceFactorsCard items={sentimentJson.performanceFactors} />
      )}

      {/* 7. Baseline context - subtle footer */}
      {sentimentJson.userBaseline && <BaselineCard data={sentimentJson.userBaseline} />}
    </>
  );
}

// =====================================================================
// MAIN EXPORT
// =====================================================================

export function DetailSheetInsights({
  isPublished,
  dateString,
  timeString,
  postSentiment,
  aiConfidence,
  sentimentJson,
}: DetailSheetInsightsProps) {
  const isNewFormat = !!sentimentJson?.captionCheck;

  return (
    <div className="space-y-3">
      <ScheduleCard isPublished={isPublished} dateString={dateString} timeString={timeString} />
      {isNewFormat ? (
        <NewInsights sentimentJson={sentimentJson!} postSentiment={postSentiment} />
      ) : (
        <LegacyInsights postSentiment={postSentiment} aiConfidence={aiConfidence} sentimentJson={sentimentJson} />
      )}
    </div>
  );
}
