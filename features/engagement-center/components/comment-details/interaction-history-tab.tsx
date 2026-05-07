"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { InteractionHistoryCard } from "../interaction-history-card";
import { UserCommentOnSocialAPI } from "../../types/aisha-comment-types";

interface InteractionHistoryTabProps {
  isLoadingHistory: boolean;
  interactions: UserCommentOnSocialAPI[];
}

export function InteractionHistoryTab({
  isLoadingHistory,
  interactions,
}: InteractionHistoryTabProps) {
  return (
    <>
      {isLoadingHistory ? (
        <div className="space-y-3 pr-1">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-full p-3 rounded-xl flex flex-col gap-2.5 bg-[#F7F7F7] dark:bg-white/10"
            >
              {/* Comment Text + View button */}
              <div className="flex items-center justify-between gap-2">
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <div className="flex items-center gap-1">
                    <Skeleton className="h-3 w-3 rounded-full" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                </div>
                <Skeleton className="h-7 w-16 rounded-lg mb-auto" />
              </div>

              {/* AI Reply */}
              <div className="p-3 bg-white dark:bg-white/10 rounded-xl space-y-2">
                <div className="flex items-center gap-1">
                  <Skeleton className="h-2.5 w-2.5 rounded-full" />
                  <Skeleton className="h-3 w-14" />
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : interactions.length === 0 ? (
        <p className="text-xs text-gray-600 dark:text-slate-400 text-center py-4">
          No interactions found
        </p>
      ) : (
        <div className="space-y-3 pr-1">
          {interactions.map((interaction) => (
            <InteractionHistoryCard
              key={interaction.commentId}
              interaction={interaction}
            />
          ))}
        </div>
      )}
    </>
  );
}