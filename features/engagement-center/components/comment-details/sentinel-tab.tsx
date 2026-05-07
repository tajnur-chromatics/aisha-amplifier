"use client";

import { useSentinel } from "@/features/engagement-center/hooks/use-sentinel";
import { CommentAgentTrace, DetailJson } from "@/features/engagement-center/types/sentinel-types";
import { BrandCalibration } from "./sentinel/brand-calibration";
import { Classification } from "./sentinel/classification";
import { CommenterIntelligence } from "./sentinel/commenter-intelligence";
import { OutputSection } from "./sentinel/output-section";
import { StrategyEngine } from "./sentinel/strategy-engine";

interface SentinelTabProps {
  commentId: number;
  onOpenInAIInsight?: () => void;
}

// ---------------------------------------------------------------------------
// Mock data — used when the API returns no traces.
// Remove this once the backend returns the full DetailJson fields.
// ---------------------------------------------------------------------------
const MOCK_TRACES: CommentAgentTrace[] = [
  {
    commentAgentTraceId: 1,
    bentoCommentId: 0,
    step: 0,
    stepName: "MediaProcessing",
    stepOrder: 0,
    title: "Media Processing",
    summary: "No media to process",
    detailJson: "",
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    durationMs: 17,
    isSuccess: true,
    errorMessage: null,
    detail: {
      processedImageUrl: "",
      processedVideoUrl: "",
    },
  },
  {
    commentAgentTraceId: 2,
    bentoCommentId: 0,
    step: 1,
    stepName: "ContextGathering",
    stepOrder: 1,
    title: "Context Gathered",
    summary: "Returning commenter - 1 previous comment. Top-level comment.",
    detailJson: "",
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    durationMs: 7,
    isSuccess: true,
    errorMessage: null,
    detail: {
      commenterHistory: {
        TotalPreviousComments: 1,
        PositiveComments: 0,
        NegativeComments: 0,
        NeutralComments: 1,
        PrevailingSentiment: "Neutral",
        HasPreviousCriticalComments: false,
        HasPreviousEscalations: false,
        FirstSeenUtc: "2026-03-06T00:00:00Z",
        LastSeenUtc: "2026-03-06T00:00:00Z",
      },
      threadDepth: 0,
      threadMessageCount: 0,
      replyPreference: "ReplyToAll",
      isAutoPublish: true,
      isOrphanComment: false,
      platform: "Facebook",
    },
  },
  {
    commentAgentTraceId: 3,
    bentoCommentId: 0,
    step: 2,
    stepName: "Reasoning",
    stepOrder: 2,
    title: "Classified as Support Request - Low risk",
    summary: "Intent: Support Request, Risk: Low, Urgency: no_reply_needed, Thread: Cold.",
    detailJson: "",
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    durationMs: 1190,
    isSuccess: true,
    errorMessage: null,
    detail: {
      commenterProfile: "FrequentEngager",
      commentIntent: "Support Request",
      riskLevel: "Low",
      urgency: "no_reply_needed",
      threadTemperature: "Cold",
      reasoning:
        "The commenter is experiencing a technical issue with viewing the content and is requesting assistance. There is no indication of negative sentiment or urgency beyond standard support.",
      suggestedTone: "Helpful",
    },
  },
  {
    commentAgentTraceId: 4,
    bentoCommentId: 0,
    step: 3,
    stepName: "StrategySelection",
    stepOrder: 3,
    title: "Strategy: AutoReply",
    summary: "Support request detected. Standard engagement.",
    detailJson: "",
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    durationMs: 0,
    isSuccess: true,
    errorMessage: null,
    detail: {
      strategy: "AutoReply",
      matchedRule: "Support request detected",
      ruleExplanation: "generate helpful, direct reply",
      replyPromptStrategy: "standard",
      inputRiskLevel: "Low",
      inputIntent: "Support Request",
      inputThreadTemp: "Cold",
    },
  },
  {
    commentAgentTraceId: 5,
    bentoCommentId: 0,
    step: 4,
    stepName: "ReplyGeneration",
    stepOrder: 4,
    title: "Reply Generated",
    summary: "Strategy: standard. Score: 0.85.",
    detailJson: "",
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    durationMs: 2200,
    isSuccess: true,
    errorMessage: null,
    detail: {
      replyPromptStrategy: "standard",
      replyContent:
        "It sounds like there might be a glitch causing the post not to expand fully. Could you try refreshing your feed or checking it on a different device? If it's still not working, send us a message, and we'll make sure you get all the...",
      score: 85,
      insight: "Addresses issue directly, offers troubleshooting, maintains brand voice",
    },
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function mergeDetailJson(traces: CommentAgentTrace[]): DetailJson {
  return traces.reduce<DetailJson>((acc, trace) => {
    if (!trace.detail) return acc;
    return { ...acc, ...trace.detail };
  }, {});
}

function SkeletonPulse({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-muted-foreground/15 ${className ?? ""}`} />;
}

function SentinelSkeleton() {
  return (
    <div className="space-y-4 p-1">
      <SkeletonPulse className="h-10 w-full rounded-md" />
      <SkeletonPulse className="h-28 w-full rounded-xl" />
      <SkeletonPulse className="h-32 w-full rounded-xl" />
      <SkeletonPulse className="h-40 w-full rounded-xl" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export function SentinelTab({ commentId, onOpenInAIInsight }: SentinelTabProps) {
  const {
    traces: apiTraces,
    isLoading,
    error,
  } = useSentinel({
    commentId,
    pageSize: 50,
  });

  if (isLoading) return <SentinelSkeleton />;

  if (error) {
    return <div className="text-center py-12 text-sm text-red-500">Failed to load agent trace.</div>;
  }

  // Use real traces if available, otherwise fall back to mock data
  const traces = apiTraces.length > 0 ? apiTraces : MOCK_TRACES;
  const sorted = [...traces].sort((a, b) => a.stepOrder - b.stepOrder);

  // const lastStep = sorted[sorted.length - 1];
  // const isComplete = lastStep?.isProcessingComplete === true;
  // const hasFailed = isComplete && !lastStep.isSuccess;
  // const isInProgress = !isComplete;

  const merged = mergeDetailJson(sorted);

  // Map step names to their durations for per-section display
  const stepDurationMap: Record<string, number> = {};
  for (const t of sorted) {
    const key = t.stepName.toLowerCase();
    stepDurationMap[key] = (stepDurationMap[key] ?? 0) + t.durationMs;
  }

  // const failedStep = sorted.find((t) => t.isSuccess === false);

  return (
    <div className="space-y-5">
      {/* <PipelineMinimap
        traces={sorted}
        isInProgress={isInProgress}
        hasFailed={hasFailed}
        failedStepName={failedStep?.title ?? failedStep?.stepName}
      /> */}

      <BrandCalibration data={merged} durationMs={stepDurationMap["contextgathering"]} />

      <CommenterIntelligence data={merged} durationMs={stepDurationMap["contextgathering"]} />

      <Classification data={merged} durationMs={stepDurationMap["reasoning"]} />

      <StrategyEngine data={merged} durationMs={stepDurationMap["strategyselection"]} />

      <OutputSection
        data={merged}
        durationMs={stepDurationMap["replygeneration"]}
        onOpenInAIInsight={onOpenInAIInsight}
      />
    </div>
  );
}
