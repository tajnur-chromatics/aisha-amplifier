"use client";

import { motion } from "motion/react";
import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";
import { parseBackendTimestamp } from "@/utils/date";
import { AiAnalysisCardSkeleton } from "./ai-analysis-card-skeleton";

function AnimatedBorderWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative rounded-xl p-0.5 overflow-hidden">
      {/* Rotating gradient border ring */}
      <motion.div
        className="absolute inset-[-50%] rounded-xl"
        style={{
          background:
            "conic-gradient(from 0deg at 50% 50%, transparent 0%, transparent 28%, #B53BFF 34%, #B53BFF 42%, transparent 47%, transparent 53%, #FA8F21 58%, #FA8F21 66%, transparent 72%, transparent 100%)",
        }}
        animate={{ rotate: 360 }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "linear",
        }}
      />
      <div className="relative rounded-[10px] bg-[#F4F3F4] dark:bg-[#0E0F19] p-3">{children}</div>
    </div>
  );
}

export interface AiAnalysisCardProps {
  performanceReasoning?: string | null;
  engagementReasoning?: string | null;
  reachReasoning?: string | null;
  impressionReasoning?: string | null;
  sentimentReasoning?: string | null;
  suggestedHashtags?: string | null;
  suggestedPostingTime?: string | null;
  suggestedRevisedPost?: string | null;
  /** True while polling for AI-generated reasoning fields */
  isGeneratingReasoning?: boolean;
}

export function AiAnalysisCard({
  performanceReasoning,
  engagementReasoning,
  reachReasoning,
  sentimentReasoning,
  suggestedHashtags,
  suggestedPostingTime,
  suggestedRevisedPost,
  isGeneratingReasoning = false,
}: AiAnalysisCardProps) {
  // Parse hashtags from string (could be comma-separated or JSON)
  const parseHashtags = (hashtags: string | null | undefined): string[] => {
    if (!hashtags) return [];
    try {
      // Try parsing as JSON array first
      const parsed = JSON.parse(hashtags);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // If not JSON, split by comma or space
      return hashtags
        .split(/[,\s]+/)
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0)
        .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`));
    }
    return [];
  };

  // Format posting time for display (uses parseBackendTimestamp for UTC to local conversion)
  const formatPostingTime = (time: string | null | undefined): string => {
    if (!time) return "";
    try {
      const date = parseBackendTimestamp(time);
      if (!isNaN(date.getTime())) {
        return date.toLocaleString("en-US", {
          weekday: "long",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        });
      }
    } catch {
      // Return as-is if not a valid date
    }
    return time;
  };

  const hashtags = parseHashtags(suggestedHashtags);
  const hasAnyContent =
    performanceReasoning ||
    engagementReasoning ||
    reachReasoning ||
    sentimentReasoning ||
    hashtags.length > 0 ||
    suggestedPostingTime ||
    suggestedRevisedPost;

  // Show skeleton if generating, placeholder if not available
  if (!hasAnyContent) {
    if (isGeneratingReasoning) return <AiAnalysisCardSkeleton />;

    return (
      <div className="bg-white/50 dark:bg-white/5 rounded-xl p-3 text-center">
        <h3 className="text-lg font-medium mb-3 flex items-center gap-2">
          <NewAiIcon className="text-primary" /> Performance Intelligence Summary
        </h3>
        <div className="text-center py-6">
          <p className="text-sm text-muted-foreground">AI analysis is not available yet.</p>
          <p className="text-xs text-muted-foreground mt-1">Check back soon for insights about this content.</p>
        </div>
      </div>
    );
  }

  return (
    <AnimatedBorderWrapper>
      <h3 className="text-lg font-medium mb-3 flex items-center gap-2">
        <NewAiIcon className="text-primary" /> Performance Intelligence Summary
      </h3>
      <div className="">
        {/* Performance Reasoning - "Overall Post Performance" */}
        {performanceReasoning && (
          <>
            <p className="text-sm font-medium my-2">Overall Post Performance</p>
            <p className="text-xs text-muted-foreground mb-3">{performanceReasoning}</p>
          </>
        )}

        {/* Engagement Reasoning - "Engagement Insight" */}
        {engagementReasoning && (
          <>
            <p className="text-sm font-medium my-2">Engagement Insight</p>
            <p className="text-xs text-muted-foreground mb-3">{engagementReasoning}</p>
          </>
        )}

        {/* Reach Reasoning */}
        {reachReasoning && (
          <>
            <p className="text-sm font-medium my-2">Reach Analysis</p>
            <p className="text-xs text-muted-foreground mb-3">{reachReasoning}</p>
          </>
        )}

        {/* Sentiment Reasoning */}
        {sentimentReasoning && (
          <>
            <p className="text-sm font-medium my-2">Audience Sentiment</p>
            <p className="text-xs text-muted-foreground mb-3">{sentimentReasoning}</p>
          </>
        )}

        {/* Suggested Revised Post */}
        {suggestedRevisedPost && (
          <>
            <p className="text-sm font-medium my-2">AI Optimization Suggestion</p>
            <p className="text-xs text-muted-foreground mb-3 italic">&ldquo;{suggestedRevisedPost}&rdquo;</p>
          </>
        )}

        {/* Suggested Hashtags */}
        {hashtags.length > 0 && (
          <>
            <p className="text-sm font-medium my-2">Suggested hashtags</p>
            <div className="flex flex-wrap items-center gap-1 mb-3">
              {hashtags.map((tag, index) => (
                <div key={index} className="text-info text-xs rounded-full p-1 px-2 bg-info/10">
                  {tag}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Suggested Posting Time */}
        {suggestedPostingTime && (
          <>
            <p className="text-sm font-medium my-2">Suggested posting time</p>
            <p className="text-xs text-muted-foreground">
              Best time:{" "}
              <span className="text-black dark:text-white font-medium">{formatPostingTime(suggestedPostingTime)}</span>
            </p>
          </>
        )}
      </div>
    </AnimatedBorderWrapper>
  );
}
