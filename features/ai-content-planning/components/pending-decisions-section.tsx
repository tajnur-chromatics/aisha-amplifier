"use client";

import { AlertTriangle, ClipboardList, MessageSquareWarning, ShieldAlert, Sparkles } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ActivityType } from "@/features/dashboard/types";
import { cn } from "@/lib/utils";
import type { PendingDecision } from "../types";

/** Map each activity type to its display config + navigation target */
function getDecisionDisplay(activityType: ActivityType): {
  icon: ReactNode;
  iconClass: string;
  iconColor: string;
  label: string;
  description: string;
  /** Content studio tab to navigate to, or null if not applicable */
  contentStudioTab: string | null;
} {
  switch (activityType) {
    case ActivityType.PostApprovalPending:
      return {
        icon: <Sparkles className="size-5" />,
        iconClass: "bg-red-100 dark:bg-red-500/15",
        iconColor: "text-red-600 dark:text-red-400",
        label: "Post Publish Approval",
        description: "AISHA has crafted posts that need your approval before publishing.",
        contentStudioTab: "drafts",
      };
    case ActivityType.CommentMarkedCritical:
      return {
        icon: <MessageSquareWarning className="size-5" />,
        iconClass: "bg-violet-100 dark:bg-violet-400/10",
        iconColor: "text-violet-600 dark:text-violet-400",
        label: "Critical Comment",
        description: "Comments flagged as critical that may need your response.",
        contentStudioTab: null,
      };
    case ActivityType.PostGuardrailBlocked:
      return {
        icon: <ShieldAlert className="size-5" />,
        iconClass: "bg-amber-100 dark:bg-amber-400/10",
        iconColor: "text-amber-600 dark:text-amber-400",
        label: "Guardrail Blocked",
        description: "Posts blocked by your safety guardrails. Review and decide whether to approve or discard.",
        contentStudioTab: "blocked",
      };
    case ActivityType.PostPublishFailed:
      return {
        icon: <AlertTriangle className="size-5" />,
        iconClass: "bg-red-100 dark:bg-red-500/15",
        iconColor: "text-red-600 dark:text-red-400",
        label: "Publish Failed",
        description: "Posts that failed to publish. Check the issue and retry.",
        contentStudioTab: "failed",
      };
    default:
      return {
        icon: <ClipboardList className="size-5" />,
        iconClass: "bg-violet-100 dark:bg-violet-400/10",
        iconColor: "text-violet-600 dark:text-violet-400",
        label: "Action Required",
        description: "Items that need your attention.",
        contentStudioTab: null,
      };
  }
}

interface PendingDecisionsSectionProps {
  decisions: PendingDecision[];
}

export function PendingDecisionsSection({ decisions }: PendingDecisionsSectionProps) {
  const router = useRouter();
  const params = useParams();
  const brandId = params.brandId;

  if (!brandId || Array.isArray(brandId)) return null;
  if (decisions.length === 0) return null;

  return (
    <div data-testid="pending-decisions-section">
      <div className="flex items-baseline justify-between mb-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight">Needs Your Attention</h2>
      </div>

      <div className="space-y-2.5">
        {decisions.map((decision) => {
          const display = getDecisionDisplay(decision.activityType);
          const totalCount = decision.brands.reduce((sum, b) => sum + (b.count ?? 1), 0);

          const handleReview = () => {
            if (display.contentStudioTab) {
              router.push(`/brands/${brandId}/content-studio?tab=${display.contentStudioTab}`);
            }
          };

          return (
            <div
              key={decision.activityType}
              className="flex items-center justify-between p-5 rounded-2xl border border-border bg-card transition-all hover:shadow-md"
              data-testid={`decision-${decision.activityType}`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={cn(
                    "size-10 rounded-xl flex items-center justify-center",
                    display.iconClass,
                    display.iconColor,
                  )}
                >
                  {display.icon}
                </div>
                <div>
                  <div className="text-sm font-semibold text-foreground">
                    {display.label}
                    {totalCount > 1 && (
                      <span className="ml-2 text-xs font-normal text-muted-foreground">({totalCount})</span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 max-w-md">{display.description}</div>
                </div>
              </div>

              <Button size="sm" onClick={handleReview} disabled={!display.contentStudioTab}>
                Review Now
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
