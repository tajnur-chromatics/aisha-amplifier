"use client";

import { useState } from "react";
import { PostCardCaptionProps } from "../types";
import { usePostCard } from "../post-card-context";
import { cn } from "@/lib/utils";

export function PostCardCaption({
  withAccountName = false,
  maxLength = 500,
  className,
}: PostCardCaptionProps) {
  const { post } = usePostCard();
  const [isExpanded, setIsExpanded] = useState(false);

  if (!post.caption) {
    return null;
  }

  const shouldTruncate = post.caption.length > maxLength && !isExpanded;
  const displayText = shouldTruncate
    ? post.caption.substring(0, maxLength)
    : post.caption;

  // Render caption with hashtag highlighting
  const renderCaption = (text: string) => {
    const parts = text.split(/(#\w+)/g);
    return parts.map((part, index) => {
      if (part.startsWith("#")) {
        return (
          <span key={index} className="text-blue-600 dark:text-blue-400">
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className={cn("px-4", className)}>
      <p className="text-sm font-normal leading-[1.4] text-foreground whitespace-pre-wrap">
        {withAccountName && (
          <span className="font-semibold mr-2">{post.accountName}</span>
        )}
        {renderCaption(displayText)}
        {shouldTruncate && (
          <>
            <span>...</span>
            <button
              onClick={() => setIsExpanded(true)}
              className="text-muted-foreground hover:text-foreground ml-1 text-sm"
            >
              more
            </button>
          </>
        )}
        {isExpanded && post.caption.length > maxLength && (
          <button
            onClick={() => setIsExpanded(false)}
            className="text-muted-foreground hover:text-foreground ml-1 text-sm"
          >
            less
          </button>
        )}
      </p>
    </div>
  );
}
