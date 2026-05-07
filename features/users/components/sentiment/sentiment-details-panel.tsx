"use client";

import React, { useState } from "react";
import { SentimentAnalysis } from "../../types";
import {
  formatPostingTimes,
  formatPostingTimesDetailed,
  formatAudienceCompact,
  formatLocationsCompact,
  formatLocationsDetailed,
  formatTrendScore,
} from "../../utils/sentiment-helpers";
import { Clock, Users, MapPin, LineChart, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SentimentDetailsPanelProps {
  sentimentData: SentimentAnalysis;
  defaultExpanded?: boolean;
  className?: string;
}

export function SentimentDetailsPanel({
  sentimentData,
  defaultExpanded = false,
  className,
}: SentimentDetailsPanelProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div
      className={cn(
        "rounded-lg border bg-gradient-to-br from-blue-50/80 to-purple-50/80 dark:from-blue-950/30 dark:to-purple-950/30 border-blue-200 dark:border-blue-800 p-3 space-y-2",
        className
      )}
    >
      {/* Compact View - Always Visible */}
      <div className="space-y-2 text-xs sm:text-sm">
        {/* Best Posting Times */}
        <div className="flex items-start gap-2">
          <Clock className="h-4 w-4 mt-0.5 text-blue-600 dark:text-blue-400 shrink-0" />
          <div className="flex-1">
            <span className="font-medium text-muted-foreground">Best Times:</span>{" "}
            <span className="text-foreground">
              {isExpanded
                ? formatPostingTimesDetailed(sentimentData.best_posting_time)
                : formatPostingTimes(sentimentData.best_posting_time)}
            </span>
          </div>
        </div>

        {/* Target Audience */}
        <div className="flex items-start gap-2">
          <Users className="h-4 w-4 mt-0.5 text-purple-600 dark:text-purple-400 shrink-0" />
          <div className="flex-1">
            <span className="font-medium text-muted-foreground">Target:</span>{" "}
            <span className="text-foreground">
              {formatAudienceCompact(sentimentData.audience)}
            </span>
          </div>
        </div>

        {/* Locations */}
        <div className="flex items-start gap-2">
          <MapPin className="h-4 w-4 mt-0.5 text-green-600 dark:text-green-400 shrink-0" />
          <div className="flex-1">
            <span className="font-medium text-muted-foreground">Locations:</span>{" "}
            <span className="text-foreground">
              {isExpanded
                ? formatLocationsDetailed(sentimentData.audience.location_preference)
                : formatLocationsCompact(sentimentData.audience.location_preference)}
            </span>
          </div>
        </div>

        {/* Trend Score - Only in Expanded View */}
        {isExpanded && (
          <div className="flex items-start gap-2">
            <LineChart className="h-4 w-4 mt-0.5 text-orange-600 dark:text-orange-400 shrink-0" />
            <div className="flex-1">
              <span className="font-medium text-muted-foreground">Trend Score:</span>{" "}
              <span className="text-foreground">
                {formatTrendScore(sentimentData.trend_prediction_score)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Toggle Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleExpanded}
        className="w-full h-7 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-100/50 dark:hover:bg-blue-900/30"
      >
        {isExpanded ? (
          <>
            <ChevronUp className="h-3 w-3 mr-1" />
            Show Less
          </>
        ) : (
          <>
            <ChevronDown className="h-3 w-3 mr-1" />
            Show More
          </>
        )}
      </Button>
    </div>
  );
}
