"use client";

import { CommentAgentTrace } from "@/features/engagement-center/types/sentinel-types";

interface PipelineMinimapProps {
  traces: CommentAgentTrace[];
  isInProgress: boolean;
  hasFailed: boolean;
  failedStepName?: string;
}

const STEP_COLORS = ["bg-amber-400", "bg-violet-500", "bg-emerald-500", "bg-sky-500", "bg-rose-500", "bg-orange-400"];

const STEP_COLORS_FAILED = "bg-red-500";

function formatDuration(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  return `${ms}ms`;
}

export function PipelineMinimap({ traces, isInProgress, hasFailed, failedStepName }: PipelineMinimapProps) {
  const totalMs = traces.reduce((sum, t) => sum + t.durationMs, 0);

  return (
    <div className="sticky top-0 z-10 bg-white dark:bg-card-secondary pt-2 pb-3 -mx-4 px-4">
      {/* Header row */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Pipeline</span>
          {isInProgress ? (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 animate-pulse">
              IN PROGRESS
            </span>
          ) : hasFailed ? (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400">
              {failedStepName ? `FAILED AT ${failedStepName.toUpperCase()}` : "FAILED"}
            </span>
          ) : (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-500">
              ALL PASSED
            </span>
          )}
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">{formatDuration(totalMs)}</span>
      </div>

      {/* Timing bar */}
      {traces.length > 0 && totalMs > 0 && (
        <>
          <div className="flex rounded-md overflow-hidden h-7 gap-px">
            {traces.map((trace, i) => {
              const width = (trace.durationMs / totalMs) * 100;
              const colorClass = !trace.isSuccess ? STEP_COLORS_FAILED : STEP_COLORS[i % STEP_COLORS.length];
              return (
                <div
                  key={trace.commentAgentTraceId}
                  className={`${colorClass} flex items-center justify-center overflow-hidden group relative`}
                  style={{ width: `${width}%`, minWidth: "32px" }}
                  title={`${trace.title || trace.stepName} · ${formatDuration(trace.durationMs)}`}
                >
                  <span className="text-[10px] font-semibold text-white uppercase tracking-wide truncate px-1.5">
                    {trace.title || trace.stepName} · {formatDuration(trace.durationMs)}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-1 text-[10px] text-muted-foreground">
            <span>0s</span>
            <span>{formatDuration(totalMs)}</span>
          </div>
        </>
      )}

      {isInProgress && traces.length === 0 && <div className="h-7 rounded-md bg-muted animate-pulse" />}
    </div>
  );
}
