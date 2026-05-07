"use client";

import { ThumbsUp, ThumbsDown, Share2, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";

interface YouTubeInteractionsProps {
  disableAll?: boolean;
}

export function YouTubeInteractions({
  disableAll = false,
}: YouTubeInteractionsProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 gap-1.5 text-muted-foreground hover:text-foreground"
          disabled={disableAll || true}
        >
          <ThumbsUp className="h-5 w-5" />
          <span className="text-sm">Like</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 gap-1.5 text-muted-foreground hover:text-foreground"
          disabled={disableAll || true}
        >
          <ThumbsDown className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 gap-1.5 text-muted-foreground hover:text-foreground"
          disabled={disableAll || true}
        >
          <Share2 className="h-5 w-5" />
          <span className="text-sm">Share</span>
        </Button>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground hover:text-foreground"
        disabled={disableAll || true}
      >
        <Bookmark className="h-5 w-5" />
      </Button>
    </div>
  );
}
