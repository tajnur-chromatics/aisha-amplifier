"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent } from "@/components/ui/sheet";
import { CommentDetails } from "@/features/engagement-center/components/comment-details";
import { UserCommentOnSocialAPI } from "@/features/engagement-center/types/aisha-comment-types";
import type { ThreadMap } from "@/features/engagement-center/utils/thread-utils";

interface CommentDetailsSheetProps {
  isDetailsOpen: boolean;
  setIsDetailsOpen: (open: boolean) => void;
  selectedComment: UserCommentOnSocialAPI | null;
  selectedCommentId: number | null;
  threadMap: ThreadMap;
}

export function CommentDetailsSheet({
  isDetailsOpen,
  setIsDetailsOpen,
  selectedComment,
  selectedCommentId,
  threadMap,
}: CommentDetailsSheetProps) {
  return (
    <Sheet open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
      <SheetContent side="right" className="p-0 [&>button]:hidden w-full sm:max-w-xl">
        {/* Close button only - no header text */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
          <span className="text-lg font-semibold">Comment Details</span>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </Button>
          </SheetClose>
        </div>
        <div className="h-[calc(100vh-73px)] overflow-y-auto">
          <CommentDetails comment={selectedComment} commentId={selectedCommentId} threadMap={threadMap} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
