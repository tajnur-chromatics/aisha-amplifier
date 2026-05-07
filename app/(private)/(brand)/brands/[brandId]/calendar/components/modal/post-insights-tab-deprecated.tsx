// Reason for Deprecation 
// this modal has been using in unified-post-modal.tsx
// Check that for deprecation reason

"use client";

import CalenderBlur from "@/assets/icons/icons-v2/calender-blur";
import ChartBlur from "@/assets/icons/icons-v2/chart-blur";
import GoalBlur from "@/assets/icons/icons-v2/goal-blur";
import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import {
  isAishaPublished,
  parseSentimentAnalysis,
} from "@/features/aisha-scheduler/types";
import { ensureUtcTimestamp } from "@/utils/date";
import { format } from "date-fns";
import { Info } from "lucide-react";

interface PostInsightsTabProps {
  schedule: AishaScheduler;
}

export function PostInsightsTab({ schedule }: PostInsightsTabProps) {
  const scheduledDate = new Date(ensureUtcTimestamp(schedule.whenToPublish));
  const dateString = format(scheduledDate, "EEEE, MMMM d");
  const timeString = format(scheduledDate, "h:mma");

  const isPublished = isAishaPublished(schedule.status);

  // Parse sentiment analysis from content JSON
  const sentiment = parseSentimentAnalysis(
    schedule.content.sentimentAnalysisJson,
  );

  return (
    <div className="space-y-3">
      {/* ================ start of scheduler main content ================================ */}

      {/* Scheduled Time card */}
      <div className="bg-black/10 dark:bg-white/5 rounded-xl p-3.5 space-y-3.5">
        <div className="flex items-center gap-2.5">
          <CalenderBlur className="h-6 w-6" />
          <span className="text-sm font-semibold text-primary">
            {isPublished ? "Published At" : "Scheduled Time"}
          </span>
        </div>

        <div className="space-y-3">
          <div className="bg-black/10 dark:bg-white/10 rounded-xl p-3.5">
            <p className="text-lg font-semibold">{dateString}</p>
            <p className="text-base text-muted-foreground font-medium">
              {timeString}
            </p>
          </div>
        </div>
      </div>

      {/* Goal + AI Confidence row */}
      {sentiment && (
        <div className="grid grid-cols-2 gap-3">
          <div className="relative bg-black/10 dark:bg-white/5 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center gap-2">
              <GoalBlur className="h-4 w-4" />
              <span className="text-sm font-semibold text-muted-foreground">
                Goal
              </span>
              {sentiment.whySentiment && (
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      className="ml-auto text-muted-foreground/60 hover:text-primary transition-colors cursor-pointer"
                      data-testid="goal-info-button"
                    >
                      <Info className="h-3.5 w-3.5" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent side="bottom" className="w-72 text-sm">
                    <p className="font-semibold text-primary mb-1">
                      Why this sentiment?
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      {sentiment.whySentiment}
                    </p>
                  </PopoverContent>
                </Popover>
              )}
            </div>
            <p className="text-base font-semibold text-primary">
              {sentiment.sentiment}
            </p>
          </div>
          <div className="relative bg-black/10 dark:bg-white/5 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center gap-2">
              <NewAiIcon className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold text-muted-foreground">
                AI Confidence
              </span>
              {sentiment.whyScore && (
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      className="ml-auto text-muted-foreground/60 hover:text-primary transition-colors cursor-pointer"
                      data-testid="ai-confidence-info-button"
                    >
                      <Info className="h-3.5 w-3.5" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent side="bottom" className="w-72 text-sm">
                    <p className="font-semibold text-primary mb-1">
                      Why this score?
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      {sentiment.whyScore}
                    </p>
                  </PopoverContent>
                </Popover>
              )}
            </div>
            <p className="text-base font-semibold text-primary">
              {Math.round(sentiment.score * 100)}%
            </p>
          </div>
        </div>
      )}

      {/* Predicted Engagement bar */}
      {sentiment && (
        <div className="bg-muted/50 dark:bg-white/5 rounded-2xl p-3.5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ChartBlur className="h-6 w-6" />
              <span className="text-sm font-semibold text-muted-foreground">
                Predicted Engagement
              </span>
            </div>
            <div className="flex items-center gap-2">
              {sentiment.whyEngagementScore && (
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      className="text-muted-foreground/60 hover:text-primary transition-colors cursor-pointer"
                      data-testid="engagement-info-button"
                    >
                      <Info className="h-3.5 w-3.5" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent side="bottom" className="w-72 text-sm">
                    <p className="font-semibold text-primary mb-1">
                      Why this engagement?
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      {sentiment.whyEngagementScore}
                    </p>
                  </PopoverContent>
                </Popover>
              )}
              <span className="text-sm font-semibold text-primary bg-info/5 px-2 py-1 rounded-xl">
                {sentiment.engagementScore}%
              </span>
            </div>
          </div>
          <div className="relative w-full h-1.5 rounded-xl bg-black/10 dark:bg-white/10">
            <div
              className="absolute inset-y-0 left-0 rounded-xl bg-destructive transition-all duration-500"
              style={{ width: `${sentiment.engagementScore}%` }}
            />
          </div>
        </div>
      )}

      {/* ================ end of scheduler main content ================================ */}
    </div>
  );
}
