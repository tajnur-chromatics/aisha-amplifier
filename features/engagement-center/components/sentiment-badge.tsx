"use client";

import { Badge } from "@/components/ui/badge";
import { APISentimentResponse } from "../types/aisha-comment-types";
import { SENTIMENT_CONFIG } from "../utils/constants";

interface SentimentBadgeProps {
  sentiment: APISentimentResponse;
  size?: "sm" | "md";
}

export function SentimentBadge({
  sentiment,
  size = "md",
}: SentimentBadgeProps) {
  // Don't render badge if sentiment is null (no data)
  if (sentiment === null) {
    return null;
  }

  // Get config for this sentiment
  const config = SENTIMENT_CONFIG[sentiment];

  // Safety check - if config not found, don't render
  if (!config) {
    return null;
  }
  const { icon: Icon, label, className } = config;

  const sizeClasses =
    size === "sm"
      ? "text-xs px-2 py-0.5"
      : "h-8 py-2 px-[0.875rem] gap-2 rounded-full";
  const iconSize = size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3";

  return (
    <Badge
      className={`${className} ${sizeClasses} font-normal text-[11px] leading-none`}
    >
      <Icon className={iconSize} />
      {label}
    </Badge>
  );
}
