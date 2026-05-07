"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { DetailJson } from "@/features/engagement-center/types/sentinel-types";
import { SectionHeader } from "./section-header";

interface ClassificationProps {
  data: DetailJson;
  durationMs?: number;
}

function getRiskColor(risk?: string) {
  const r = risk?.toLowerCase();
  if (r === "high" || r === "critical") return "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400";
  if (r === "medium") return "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
  return "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
}

function getTempColor(temp?: string) {
  const t = temp?.toLowerCase();
  if (t === "hot" || t === "escalating") return "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400";
  if (t === "warm") return "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
  return "bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400";
}

export function Classification({ data, durationMs }: ClassificationProps) {
  const {
    commentIntent,
    riskLevel,
    urgency,
    threadTemperature,
    reasoning,
    newIntent,
    newRiskLevel,
    newThreadTemperature,
  } = data;

  const hasReeval = newIntent || newRiskLevel || newThreadTemperature;
  const urgencyLabel = urgency ? urgency.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : null;

  return (
    <section className="space-y-2">
      <SectionHeader label="Classification" durationMs={durationMs} />
      <div className="rounded-xl border border-border bg-card p-4 space-y-4">
        {/* Primary intent */}
        {commentIntent && <h2 className="text-2xl font-bold tracking-tight">{commentIntent}</h2>}

        {/* Signal tags */}
        <div className="grid grid-cols-3 gap-2">
          <div className={`rounded-lg p-3 text-center ${getRiskColor(riskLevel)}`}>
            <p className="text-[10px] font-semibold tracking-widest uppercase mb-1 opacity-70">Risk</p>
            <p className="text-sm font-bold">{riskLevel ?? "—"}</p>
          </div>
          <div className="rounded-lg p-3 text-center bg-muted">
            <p className="text-[10px] font-semibold tracking-widest uppercase mb-1 text-muted-foreground">Urgency</p>
            <p className="text-sm font-bold">{urgencyLabel ?? "—"}</p>
          </div>
          <div className={`rounded-lg p-3 text-center ${getTempColor(threadTemperature)}`}>
            <p className="text-[10px] font-semibold tracking-widest uppercase mb-1 opacity-70">Thread</p>
            <p className="text-sm font-bold">{threadTemperature ?? "—"}</p>
          </div>
        </div>

        {/* AI Reasoning — highlighted */}
        {reasoning && (
          <div className="rounded-lg border-l-4 border-amber-400 bg-amber-50 dark:bg-amber-900/20 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span className="text-[10px] font-bold tracking-widest text-amber-700 dark:text-amber-400 uppercase">
                AI Reasoning
              </span>
            </div>
            <p className="text-sm text-foreground leading-relaxed">{reasoning}</p>
          </div>
        )}

        {/* Re-evaluation — before/after */}
        {hasReeval && (
          <div className="border-t border-border pt-3 space-y-2">
            <p className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Re-evaluated</p>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs">
              <div className="text-muted-foreground text-center">
                {[commentIntent, riskLevel, threadTemperature].filter(Boolean).join(" · ")}
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <div className="font-semibold text-center">
                {[newIntent ?? commentIntent, newRiskLevel ?? riskLevel, newThreadTemperature ?? threadTemperature]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
