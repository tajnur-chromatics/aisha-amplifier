"use client";

import React, { useState } from "react";
import { SentimentAnalysis } from "../../types";
import {
  formatAudienceCompact,
  formatLocationsCompact,
  formatTrendScore,
  getEngagementPercentage,
} from "../../utils/sentiment-helpers";
import {
  Clock,
  Users,
  MapPin,
  TrendingUp,
  ChevronDown,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface SentimentAnalysisHeaderProps {
  sentimentData: SentimentAnalysis;
  defaultExpanded?: boolean;
  className?: string;
}

export function SentimentAnalysisHeader({
  sentimentData,
  defaultExpanded = false,
  className,
}: SentimentAnalysisHeaderProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  // Determine engagement color based on percentage
  const engagementPercentage = getEngagementPercentage(
    sentimentData.probable_engagement
  );
  const engagementColor =
    engagementPercentage >= 70
      ? "text-green-600 dark:text-green-400"
      : engagementPercentage >= 40
        ? "text-blue-600 dark:text-blue-400"
        : "text-orange-600 dark:text-orange-400";

  return (
    <div
      className={cn(
        "rounded-lg border bg-gradient-to-br from-blue-50/50 via-purple-50/30 to-pink-50/50 dark:from-blue-950/20 dark:via-purple-950/15 dark:to-pink-950/20 border-blue-200/60 dark:border-blue-800/40 overflow-hidden",
        className
      )}
    >
      {/* Clickable Header Section - Always Visible */}
      <button
        onClick={toggleExpanded}
        className="w-full px-4 py-2.5 flex items-center justify-between bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 dark:from-blue-500/5 dark:via-purple-500/5 dark:to-pink-500/5 hover:from-blue-500/15 hover:via-purple-500/15 hover:to-pink-500/15 dark:hover:from-blue-500/10 dark:hover:via-purple-500/10 dark:hover:to-pink-500/10 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Wand2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100">
            Post Performance Analysis
          </h3>
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-blue-600 dark:text-blue-400 transition-transform duration-200",
            isExpanded && "rotate-180"
          )}
        />
      </button>

      {/* Expanded Content Section */}
      {isExpanded && (
        <div className="p-4 space-y-3 border-t border-blue-200/40 dark:border-blue-800/30">
          {/* Predicted Engagement */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className={cn("h-4 w-4", engagementColor)} />
              <span className="text-sm font-medium text-muted-foreground">
                Predicted Engagement:
              </span>
            </div>
            <Badge
              variant={
                engagementPercentage >= 70
                  ? "success"
                  : engagementPercentage >= 40
                    ? "default"
                    : "secondary"
              }
              className="font-semibold"
            >
              {sentimentData.probable_engagement}
            </Badge>
          </div>

          {/* Best Posting Times */}
          <div className="flex items-start gap-2">
            <Clock className="h-4 w-4 mt-0.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <div className="flex-1">
              <span className="text-sm font-medium text-muted-foreground block mb-1">
                Best Posting Times:
              </span>
              <span className="text-sm text-foreground">
                {sentimentData.best_posting_time.slice(0, 3).join(", ")}
              </span>
            </div>
          </div>

          {/* 2-Column Grid: Top Locations & Target Audience */}
          <div className="grid grid-cols-2 gap-4">
            {/* Top Locations */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-green-600 dark:text-green-400 shrink-0" />
                <span className="text-sm font-medium text-muted-foreground">
                  Top Locations:
                </span>
              </div>
              <span className="text-sm text-foreground pl-5.5">
                {formatLocationsCompact(
                  sentimentData.audience.location_preference
                )}
              </span>
            </div>

            {/* Target Audience */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-purple-600 dark:text-purple-400 shrink-0" />
                <span className="text-sm font-medium text-muted-foreground">
                  Target Audience:
                </span>
              </div>
              <span className="text-sm text-foreground pl-5.5">
                {formatAudienceCompact(sentimentData.audience)}
              </span>
            </div>
          </div>

          {/* Trend Prediction Score */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              <span className="text-sm font-medium text-muted-foreground">
                Trend Prediction Score:
              </span>
            </div>
            <span className="text-sm font-semibold text-foreground">
              {formatTrendScore(sentimentData.trend_prediction_score)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
