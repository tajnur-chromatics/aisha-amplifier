"use client";

import { Heart, MessageCircle, Send, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InstagramInteractionsProps {
  onCommentClick?: () => void;
  disableAll?: boolean;
  commentCount?: number;
  criticalCommentCount?: number;
}

export function InstagramInteractions({
  onCommentClick,
  disableAll = false,
  commentCount = 0,
  criticalCommentCount = 0,
}: InstagramInteractionsProps) {
  const hasCritical = criticalCommentCount > 0;

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          disabled={disableAll || true}
        >
          <Heart className="h-6 w-6" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={`h-8 gap-1.5 ${
            hasCritical
              ? "text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
              : disableAll || !onCommentClick
                ? "text-muted-foreground hover:text-foreground"
                : "bg-foreground/10 text-foreground/80 hover:bg-white hover:text-foreground"
          }`}
          disabled={disableAll || !onCommentClick}
          onClick={onCommentClick}
        >
          <MessageCircle className="h-6 w-6" />
          {commentCount > 0 && (
            <span className="text-xs">({commentCount})</span>
          )}
          {hasCritical && (
            <span className="px-1.5 py-0.5 text-xs bg-red-500 text-white rounded-full">
              {criticalCommentCount}
            </span>
          )}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          disabled={disableAll || true}
        >
          <Send className="h-6 w-6" />
        </Button>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground hover:text-foreground"
        disabled={disableAll || true}
      >
        <Bookmark className="h-6 w-6" />
      </Button>
    </div>
  );
}
