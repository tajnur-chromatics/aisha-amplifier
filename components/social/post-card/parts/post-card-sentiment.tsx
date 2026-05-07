"use client";

import { PostCardSentimentProps } from "../types";
import { usePostCard } from "../post-card-context";
import { SentimentAnalysisHeader } from "@/features/users/components/sentiment";
import { cn } from "@/lib/utils";

export function PostCardSentiment({
  defaultExpanded = false,
  className,
}: PostCardSentimentProps) {
  const { post } = usePostCard();

  if (!post.sentimentAnalysis) {
    return null;
  }

  return (
    <div className={cn("px-4", className)}>
      <SentimentAnalysisHeader
        sentimentData={post.sentimentAnalysis}
        defaultExpanded={defaultExpanded}
      />
    </div>
  );
}
