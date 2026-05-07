"use client";

import { ArrowRight } from "lucide-react";
import { DetailJson } from "@/features/engagement-center/types/sentinel-types";
import { SectionHeader } from "./section-header";

interface OutputSectionProps {
  data: DetailJson;
  durationMs?: number;
  onOpenInAIInsight?: () => void;
}

function getScoreLabel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: "Good", color: "text-emerald-600 dark:text-emerald-400" };
  if (score >= 50) return { label: "Needs Review", color: "text-amber-600 dark:text-amber-400" };
  return { label: "Poor", color: "text-red-600 dark:text-red-400" };
}

function ScoreRing({ score }: { score: number }) {
  const { label } = getScoreLabel(score);
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const strokeColor = score >= 80 ? "#10b981" : score >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <div className="flex items-center gap-3 shrink-0">
      <div className="relative w-12 h-12">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 48 48">
          <circle cx="24" cy="24" r={radius} fill="none" stroke="currentColor" strokeWidth="4" className="text-muted" />
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold tabular-nums">
          {score}
        </span>
      </div>
      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold">Quality Score</span>
          <span
            className={`text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full ${
              score >= 80
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                : score >= 50
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                  : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
            }`}
          >
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}

export function OutputSection({ data, durationMs, onOpenInAIInsight }: OutputSectionProps) {
  const { score: rawScore, insight, replyContent, processedImageUrl, processedVideoUrl } = data;

  // API returns score as 0-1 decimal, normalize to 0-100 for display
  const score = rawScore !== undefined && rawScore <= 1 ? Math.round(rawScore * 100) : rawScore;
  const hasMedia = processedImageUrl || processedVideoUrl;

  return (
    <section className="space-y-2">
      <SectionHeader label="Output" durationMs={durationMs} />
      <div className="rounded-xl border border-border bg-card p-4 space-y-4">
        {/* Score row */}
        {score !== undefined && (
          <div className="space-y-1.5">
            <ScoreRing score={score} />
            {insight && <p className="text-xs text-muted-foreground">{insight}</p>}
          </div>
        )}

        {/* Media */}
        {!hasMedia && (
          <div className="rounded-lg border border-dashed border-border px-3 py-2 text-xs text-muted-foreground text-center">
            No media attachments detected
          </div>
        )}

        {/* Reply preview */}
        {replyContent && (
          <div className="space-y-1.5 border-t border-border pt-3">
            <p className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Generated Reply</p>
            <p className="text-sm text-foreground leading-relaxed line-clamp-3">{replyContent}</p>
            {onOpenInAIInsight && (
              <button
                type="button"
                onClick={onOpenInAIInsight}
                className="flex items-center gap-1 text-sm font-semibold text-violet-600 dark:text-violet-400 hover:underline mt-1"
                data-testid="open-in-ai-insight"
              >
                Open in AI Insight
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
