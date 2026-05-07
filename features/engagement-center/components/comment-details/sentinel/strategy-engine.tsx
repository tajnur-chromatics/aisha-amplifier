"use client";

import { Info, Wand2 } from "lucide-react";
import { DetailJson } from "@/features/engagement-center/types/sentinel-types";
import { SectionHeader } from "./section-header";

interface StrategyEngineProps {
  data: DetailJson;
  durationMs?: number;
}

const STRATEGY_BADGE: Record<string, string> = {
  AutoReply: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  Defer: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Ignore: "bg-muted text-muted-foreground",
  Escalate: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const REPLY_PREFERENCE_LABELS: Record<string, string> = {
  ReplyToAll: "Reply to All",
  ReplyToMeaningful: "Meaningful Only",
  CriticalOnly: "Critical Only",
};

function buildEngagementReason(replyPreference?: string): {
  filterLabel: string;
  alternativeLabel: string;
  wouldQualify: boolean;
} {
  const filterLabel = REPLY_PREFERENCE_LABELS[replyPreference ?? ""] ?? replyPreference ?? "Reply to All";
  const alternativeLabel =
    replyPreference === "ReplyToAll"
      ? "Meaningful Only"
      : replyPreference === "ReplyToMeaningful"
        ? "Critical Only"
        : "Meaningful Only";
  // CriticalOnly comments qualify under the broader Meaningful filter; others do not qualify under the stricter alternative
  const wouldQualify = replyPreference === "CriticalOnly";
  return { filterLabel, alternativeLabel, wouldQualify };
}

export function StrategyEngine({ data, durationMs }: StrategyEngineProps) {
  const { strategy, matchedRule, ruleExplanation, suggestedTone: rawTone, deferMinutes, replyPreference } = data;
  const suggestedTone = rawTone && rawTone !== "null" ? rawTone : undefined;

  const badgeClass = STRATEGY_BADGE[strategy ?? ""] ?? "bg-muted text-muted-foreground";

  const deferLabel =
    deferMinutes && deferMinutes > 0
      ? `${deferMinutes} minute${deferMinutes > 1 ? "s" : ""}`
      : "None — replied immediately";

  return (
    <section className="space-y-2">
      <SectionHeader label="Strategy Engine" durationMs={durationMs} />
      <div className="rounded-xl border border-border bg-card p-4 space-y-4">
        {/* Strategy header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center shrink-0">
              <Wand2 className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <p className="text-base font-bold">{strategy ?? "—"}</p>
              <p className="text-xs text-muted-foreground">Rule-based decision</p>
            </div>
          </div>
          {strategy && (
            <span
              className={`text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full shrink-0 ${badgeClass}`}
            >
              Automatic
            </span>
          )}
        </div>

        {/* Rule + Tone + Defer */}
        <div className="space-y-2.5 border-t border-border pt-3">
          {matchedRule && (
            <div className="grid grid-cols-[60px_1fr] gap-2 text-sm">
              <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase pt-0.5">
                Rule
              </span>
              <span className="font-medium">
                {matchedRule}
                {ruleExplanation && <span className="text-muted-foreground"> → {ruleExplanation}</span>}
              </span>
            </div>
          )}
          {suggestedTone && (
            <div className="grid grid-cols-[60px_1fr] gap-2 text-sm">
              <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase pt-0.5">
                Tone
              </span>
              <span className="font-medium">{suggestedTone}</span>
            </div>
          )}
          <div className="grid grid-cols-[60px_1fr] gap-2 text-sm">
            <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase pt-0.5">
              Defer
            </span>
            <span className="font-medium">{deferLabel}</span>
          </div>
        </div>

        {/* Engagement reason */}
        {replyPreference && (
          <div className="flex items-start gap-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            {(() => {
              const { filterLabel, alternativeLabel, wouldQualify } = buildEngagementReason(replyPreference);
              return (
                <span>
                  {"Engaged because filter is set to "}
                  <strong className="text-foreground">{filterLabel}</strong>
                  {". Under "}
                  <em>{alternativeLabel}</em>
                  {`, this would ${wouldQualify ? "still" : "not"} qualify.`}
                </span>
              );
            })()}
          </div>
        )}
      </div>
    </section>
  );
}
