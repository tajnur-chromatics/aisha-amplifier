"use client";

import { Heart, MessageCircle, Share2, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TikTokInteractionsProps {
  onCommentClick?: () => void;
  disableAll?: boolean;
}

export function TikTokInteractions({
  onCommentClick,
  disableAll = false,
}: TikTokInteractionsProps) {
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
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          disabled={disableAll || !onCommentClick}
          onClick={onCommentClick}
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          disabled={disableAll || true}
        >
          <Share2 className="h-6 w-6" />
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
