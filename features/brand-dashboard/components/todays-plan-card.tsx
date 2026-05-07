import { Loader2, Pause, Play } from "lucide-react";
import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AutomationTooltip, FeatureAutomationTooltip } from "@/features/dashboard/components/automation-tooltip";
import type { Brand } from "@/features/brand/types";
import type { BrandPlan } from "@/features/brand-plan/types";
import type { AutomationLevel, AutomationStatusResponse, ToggleAutomationRequest } from "@/features/dashboard/types";
import { cn } from "@/lib/utils";

interface TodaysPlanCardProps {
  brand: Brand | undefined;
  todaysPlan: BrandPlan | null;
  automationStatus: AutomationStatusResponse | undefined;
  automationLevel: AutomationLevel;
  isStatusLoading: boolean;
  isTogglingFor: (match: Partial<ToggleAutomationRequest>) => boolean;
  hasConnectedPages: boolean;
  onToggleBrandAll: (enable: boolean) => void;
  onToggleFeature: (feature: "generation" | "publish" | "reply", newValue: boolean) => void;
  onWhyPlan: () => void;
}

const DOT_COLOR: Record<AutomationLevel, string> = {
  all: "bg-emerald-400",
  partial: "bg-amber-400",
  none: "bg-red-400",
};

export function TodaysPlanCard({
  brand,
  todaysPlan,
  automationStatus,
  automationLevel,
  isStatusLoading,
  isTogglingFor,
  hasConnectedPages,
  onToggleBrandAll,
  onToggleFeature,
  onWhyPlan,
}: TodaysPlanCardProps) {
  const noneOn = automationLevel === "none";
  // Master button loading: match brand-level toggle (userPageTokenId: null, with a brandId set)
  const isMasterToggling = isTogglingFor({ userPageTokenId: null });
  const isMasterDisabled = !hasConnectedPages || isStatusLoading || isMasterToggling;

  const dotColor = DOT_COLOR[automationLevel];

  const genCount = automationStatus?.pagesWithAutoGenerationEnabled ?? 0;
  const pubCount = automationStatus?.pagesWithAutooPublishEnabled ?? 0;
  const replyCount = automationStatus?.pagesWithAutoReplyEnabled ?? 0;
  const isGenerationEnabled = genCount > 0;
  const isPublishEnabled = pubCount > 0;
  const isReplyEnabled = replyCount > 0;

  return (
    <div className="col-span-1 md:col-span-2 flex flex-col bg-black/20 dark:bg-black/30 backdrop-blur-sm rounded-xl p-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">How Aisha is growing {brand?.name ?? ""} today</h1>
          <p className="text-sm text-white/70 mt-1">
            AI-driven execution across publishing, engagement, and content preparation
          </p>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className={isMasterDisabled ? "cursor-not-allowed" : ""}>
                <Button
                  variant="ghost"
                  disabled={isMasterDisabled}
                  onClick={() => onToggleBrandAll(noneOn)}
                  className="shrink-0 rounded-lg bg-white/10 hover:bg-white/15 text-white hover:text-white border border-white/10 disabled:opacity-50 disabled:pointer-events-none"
                  data-testid="brand-automation-master-button"
                >
                  {isMasterToggling ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span className={cn("w-2 h-2 rounded-full shrink-0", dotColor)} />
                      {noneOn ? (
                        <Play className="w-4 h-4" />
                      ) : (
                        <Pause className="w-4 h-4" />
                      )}
                    </>
                  )}
                  <span className="relative">
                    <span className="invisible">Resume Brand</span>
                    <span className="absolute inset-0">
                      {isMasterToggling
                        ? noneOn
                          ? "Resuming..."
                          : "Pausing..."
                        : noneOn
                          ? "Resume Brand"
                          : "Pause Brand"}
                    </span>
                  </span>
                </Button>
              </span>
            </TooltipTrigger>
            {!hasConnectedPages ? (
              <TooltipContent><p className="text-sm">Connect a social page first</p></TooltipContent>
            ) : (
              <AutomationTooltip
                title="Brand automation"
                level={automationLevel}
                pageStatuses={automationStatus?.pageStatuses?.map((p) => {
                  const allOn = p.isAutoGenerationEnabled && p.isAutoPublishEnabled && p.isAutoReplyPublishForComment;
                  const nonePageOn = !p.isAutoGenerationEnabled && !p.isAutoPublishEnabled && !p.isAutoReplyPublishForComment;
                  return { name: p.pageName, level: allOn ? "all" as const : nonePageOn ? "none" as const : "partial" as const };
                })}
                clarification={
                  noneOn
                    ? "No automation is running for this brand."
                    : automationLevel === "all"
                      ? "All automation features are running."
                      : undefined
                }
              />
            )}
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Today's Plan Card */}
      <div className="flex-1 p-5 rounded-xl bg-linear-to-r from-black/20 to-black/10">
        <div className="h-full flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 mt-1">
              <div className="w-6 h-6 rounded-full flex items-center justify-center">
                <NewAiIcon className="w-5 h-5 text-primary" />
              </div>
              <span className="text-sm text-white">Aisha&apos;s Today&apos;s Plan</span>
            </div>
            <p className="text-white leading-relaxed">{todaysPlan?.planGoal ?? "No plan available for today."}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-5">
            <TooltipProvider>
              {/* Why This Plan */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className={!todaysPlan ? "cursor-not-allowed" : ""}>
                    <Button
                      variant="ghost"
                      disabled={!todaysPlan}
                      onClick={onWhyPlan}
                      className="rounded-lg bg-white/10 hover:bg-white/15 text-white hover:text-white text-sm border border-white/10 disabled:opacity-50 disabled:pointer-events-none"
                    >
                      Why This Plan?
                    </Button>
                  </span>
                </TooltipTrigger>
                {!todaysPlan && (
                  <TooltipContent>
                    <p className="text-sm">Today&apos;s plan isn&apos;t available yet. Check back soon.</p>
                  </TooltipContent>
                )}
              </Tooltip>

              {/* Content Generation Toggle */}
              <FeatureToggleButton
                label="Content Generation"
                isEnabled={isGenerationEnabled}
                isDisabled={!hasConnectedPages || isStatusLoading}
                isLoading={isTogglingFor({ enableAutoGeneration: !isGenerationEnabled })}
                hasConnectedPages={hasConnectedPages}
                onToggle={() => onToggleFeature("generation", !isGenerationEnabled)}
                tooltipDescription={isGenerationEnabled ? "Aisha is actively creating content drafts for your pages." : "Aisha will not create content drafts until resumed."}
                actionHint={isGenerationEnabled ? "Clicking this button will stop automatic content creation." : "Clicking this button will enable automatic content creation."}
                testId="toggle-auto-generation-button"
              />

              {/* Content Publishing Toggle */}
              <FeatureToggleButton
                label="Content Publishing"
                isEnabled={isPublishEnabled}
                isDisabled={!hasConnectedPages || isStatusLoading}
                isLoading={isTogglingFor({ enableAutoPublish: !isPublishEnabled })}
                hasConnectedPages={hasConnectedPages}
                onToggle={() => onToggleFeature("publish", !isPublishEnabled)}
                tooltipDescription={isPublishEnabled ? "Aisha is actively publishing scheduled content to your pages." : "Aisha will not publish content until resumed."}
                actionHint={isPublishEnabled ? "Clicking this button will stop automatic publishing." : "Clicking this button will enable automatic publishing."}
                testId="toggle-auto-publish-button"
              />

              {/* Auto Reply Toggle */}
              <FeatureToggleButton
                label="Auto Reply"
                isEnabled={isReplyEnabled}
                isDisabled={!hasConnectedPages || isStatusLoading}
                isLoading={isTogglingFor({ enableAutoReply: !isReplyEnabled })}
                hasConnectedPages={hasConnectedPages}
                onToggle={() => onToggleFeature("reply", !isReplyEnabled)}
                tooltipDescription={isReplyEnabled ? "Aisha is actively replying to comments on your posts." : "Aisha will not reply to comments until resumed."}
                actionHint={isReplyEnabled ? "Clicking this button will stop automatic replies." : "Clicking this button will enable automatic replies."}
                testId="toggle-auto-reply-button"
              />
            </TooltipProvider>
          </div>
        </div>
      </div>
    </div>
  );
}

interface FeatureToggleButtonProps {
  label: string;
  isEnabled: boolean;
  isDisabled: boolean;
  isLoading: boolean;
  hasConnectedPages: boolean;
  onToggle: () => void;
  tooltipDescription: string;
  actionHint: string;
  testId: string;
}

function FeatureToggleButton({
  label,
  isEnabled,
  isDisabled,
  isLoading,
  hasConnectedPages,
  onToggle,
  tooltipDescription,
  actionHint,
  testId,
}: FeatureToggleButtonProps) {
  const disabled = isDisabled || isLoading;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={disabled ? "cursor-not-allowed" : ""}>
          <Button
            variant="ghost"
            disabled={disabled}
            onClick={onToggle}
            className="rounded-lg bg-white/10 hover:bg-white/15 text-white hover:text-white text-sm border border-white/10 disabled:opacity-50 disabled:pointer-events-none justify-start"
            data-testid={testId}
          >
            <span className="w-3.5 h-3.5 shrink-0 flex items-center justify-center">
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isEnabled ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
            </span>
            {/* Invisible "Resume" text to reserve max width */}
            <span className="relative">
              <span className="invisible">Resume {label}</span>
              <span className="absolute inset-0">
                {isLoading
                  ? isEnabled
                    ? "Pausing..."
                    : "Resuming..."
                  : isEnabled
                    ? `Pause ${label}`
                    : `Resume ${label}`}
              </span>
            </span>
          </Button>
        </span>
      </TooltipTrigger>
      {!hasConnectedPages ? (
        <TooltipContent><p className="text-sm">Connect a social page first</p></TooltipContent>
      ) : (
        <FeatureAutomationTooltip
          title={label}
          description={tooltipDescription}
          isEnabled={isEnabled}
          actionHint={actionHint}
        />
      )}
    </Tooltip>
  );
}
