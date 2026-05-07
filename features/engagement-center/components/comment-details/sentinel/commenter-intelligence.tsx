"use client";

import { AlertTriangle, UserRound } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DetailJson } from "@/features/engagement-center/types/sentinel-types";
import { splitCamelCase } from "@/lib/utils";
import { SectionHeader } from "./section-header";

interface CommenterIntelligenceProps {
  data: DetailJson;
  durationMs?: number;
}

function formatDate(iso?: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function CommenterIntelligence({ data, durationMs }: CommenterIntelligenceProps) {
  const { commenterHistory, commenterProfile, threadDepth } = data;
  const total = commenterHistory?.TotalPreviousComments ?? 0;
  const isReturning = total > 0;

  return (
    <section className="space-y-2">
      <SectionHeader label="Commenter Intel" durationMs={durationMs} />
      <div className="rounded-xl border border-border bg-card p-4 space-y-4">
        {/* Visitor identity row */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
            <UserRound className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold">{isReturning ? "Returning Visitor" : "New Visitor"}</span>
              {commenterProfile && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
                  {splitCamelCase(commenterProfile)}
                </span>
              )}
              {threadDepth !== undefined && threadDepth === 0 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium cursor-help">
                        Top-level Comment
                      </span>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-56">
                      This is the original comment that started the conversation on your post.
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
            {commenterHistory?.FirstSeenUtc ? (
              <p className="text-xs text-muted-foreground mt-0.5">
                First seen {formatDate(commenterHistory.FirstSeenUtc)}{" "}
                {total > 0 && `· ${total} previous comment${total > 1 ? "s" : ""}`}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground mt-0.5">No prior interactions</p>
            )}
          </div>
        </div>

        {/* History + risk row */}
        {isReturning ? (
          <div className="flex items-start justify-between border-t border-border pt-3">
            <div>
              <p className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase mb-2">
                Comment History
              </p>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  {commenterHistory?.PositiveComments ?? 0} positive
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                  {commenterHistory?.NegativeComments ?? 0} negative
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-muted-foreground shrink-0" />
                  {commenterHistory?.NeutralComments ?? 0} neutral
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase mb-2">Risk</p>
              {commenterHistory?.HasPreviousCriticalComments || commenterHistory?.HasPreviousEscalations ? (
                <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span className="text-xs font-semibold">High</span>
                </div>
              ) : (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">None</span>
              )}
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground border-t border-border pt-3">
            New visitor · No prior interactions
          </p>
        )}
      </div>
    </section>
  );
}
