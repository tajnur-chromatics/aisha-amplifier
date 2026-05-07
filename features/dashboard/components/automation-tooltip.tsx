import { TooltipContent } from "@/components/ui/tooltip";
import type { AutomationLevel } from "../types";
import { cn } from "@/lib/utils";

const TOOLTIP_STYLE =
  "bg-white dark:bg-gray-900 border border-border/60 shadow-xl p-0 overflow-hidden backdrop-blur-sm";
const ARROW_STYLE = "bg-white fill-white dark:bg-gray-900 dark:fill-gray-900";

const BADGE_STYLE: Record<AutomationLevel, string> = {
  all: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  partial:
    "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  none: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",
};

const DOT_STYLE: Record<AutomationLevel, string> = {
  all: "bg-emerald-500",
  partial: "bg-amber-500",
  none: "bg-red-500",
};

const BADGE_LABEL: Record<AutomationLevel, string> = {
  all: "All active",
  partial: "Partially active",
  none: "All paused",
};

/* ── Master-level tooltip (App-wide / Brand / Page) ── */

interface PageStatusEntry {
  name: string;
  level: AutomationLevel;
}

interface AutomationTooltipProps {
  title: string;
  level: AutomationLevel;
  stats?: string;
  pageStatuses?: PageStatusEntry[];
  featureBreakdown?: {
    generation: boolean;
    publishing: boolean;
    autoReply: boolean;
  };
  clarification?: string;
}

export function AutomationTooltip({
  title,
  level,
  stats,
  pageStatuses,
  featureBreakdown,
  clarification,
}: AutomationTooltipProps) {
  const noneOn = level === "none";

  return (
    <TooltipContent className={TOOLTIP_STYLE} arrowClassName={ARROW_STYLE}>
      <div className="px-3.5 py-3 max-w-xs">
        {/* Header: dot + title + badge */}
        <div className="flex items-center justify-between gap-3 mb-1">
          <div className="flex items-center gap-2">
            <span
              className={cn("w-2 h-2 rounded-full shrink-0", DOT_STYLE[level])}
            />
            <p className="text-sm font-semibold text-foreground">{title}</p>
          </div>
          <span
            className={cn(
              "text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0",
              BADGE_STYLE[level],
            )}
          >
            {BADGE_LABEL[level]}
          </span>
        </div>

        {/* Page status list */}
        {pageStatuses && pageStatuses.length > 0 && (
          <div className="mt-3 mb-1 space-y-1.5 ml-4">
            {pageStatuses.map((page) => (
              <div key={page.name} className="flex items-center justify-between gap-4">
                <span className="text-[13px] text-muted-foreground truncate">{page.name}</span>
                <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0", BADGE_STYLE[page.level])}>
                  {BADGE_LABEL[page.level]}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Stats line (fallback if no page statuses) */}
        {!pageStatuses?.length && stats && (
          <p className="text-[13px] text-muted-foreground ml-4 mb-1">{stats}</p>
        )}

        {/* Feature breakdown for partial state */}
        {featureBreakdown && level === "partial" && (
          <div className="mt-2 mb-1 space-y-1.5 ml-4">
            <FeatureRow
              label="Generation"
              active={featureBreakdown.generation}
            />
            <FeatureRow
              label="Publishing"
              active={featureBreakdown.publishing}
            />
            <FeatureRow
              label="Auto Reply"
              active={featureBreakdown.autoReply}
            />
          </div>
        )}

        {/* Clarification */}
        {clarification && (
          <div className="mt-3 pt-2.5 border-t border-border/50 ml-4">
            <p className="text-[12px] text-muted-foreground/80 leading-relaxed">
              <span className="font-medium text-muted-foreground">
                What this means:{" "}
              </span>
              {clarification}
            </p>
          </div>
        )}

        {/* Action hint */}
        <p className="text-[12px] text-muted-foreground/60 mt-3 ml-4">
          {noneOn
            ? "Click the button to Resume all"
            : "Click the button to Pause all"}
        </p>
      </div>
    </TooltipContent>
  );
}

/* ── Feature-level tooltip (Generation / Publishing / Auto Reply) ── */

interface FeatureAutomationTooltipProps {
  title: string;
  isEnabled: boolean;
  description: string;
  actionHint: string;
}

export function FeatureAutomationTooltip({
  title,
  isEnabled,
  description,
  actionHint,
}: FeatureAutomationTooltipProps) {
  return (
    <TooltipContent className={TOOLTIP_STYLE} arrowClassName={ARROW_STYLE}>
      <div className="px-3.5 py-3 w-72">
        {/* Header: dot + title + badge */}
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "w-2 h-2 rounded-full shrink-0",
                isEnabled ? "bg-emerald-500" : "bg-red-500",
              )}
            />
            <p className="text-sm font-semibold text-foreground">{title}</p>
          </div>
          <span
            className={cn(
              "text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0",
              isEnabled
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                : "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",
            )}
          >
            {isEnabled ? "Active" : "Paused"}
          </span>
        </div>

        {/* What this means */}
        <p className="text-[13px] text-muted-foreground leading-relaxed">
          <span className="font-medium text-foreground/80">What this means: </span>
          {description}
        </p>

        {/* Action hint */}
        <div className="mt-2 pt-2 border-t border-border/50">
          <p className="text-[12px] text-muted-foreground/70 leading-relaxed">
            {actionHint}
          </p>
        </div>
      </div>
    </TooltipContent>
  );
}

/* ── Helper: feature row with dot ── */

function FeatureRow({ label, active }: { label: string; active: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-[13px] text-muted-foreground">{label}</span>
      <span
        className={cn(
          "w-2 h-2 rounded-full shrink-0",
          active ? "bg-emerald-500" : "bg-gray-300 dark:bg-gray-600",
        )}
      />
    </div>
  );
}
