"use client";

import { MessageCircle, Repeat2, Heart, Share2, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";

interface XInteractionsProps {
  onCommentClick?: () => void;
  disableAll?: boolean;
}

export function XInteractions({
  onCommentClick,
  disableAll = false,
}: XInteractionsProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-blue-500"
          disabled={disableAll || !onCommentClick}
          onClick={onCommentClick}
        >
          <MessageCircle className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-green-500"
          disabled={disableAll || true}
        >
          <Repeat2 className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-pink-500"
          disabled={disableAll || true}
        >
          <Heart className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-blue-500"
          disabled={disableAll || true}
        >
          <Share2 className="h-5 w-5" />
        </Button>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground hover:text-blue-500"
        disabled={disableAll || true}
      >
        <Bookmark className="h-5 w-5" />
      </Button>
    </div>
  );
}
