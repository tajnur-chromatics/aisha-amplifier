import { Loader2, Pause, Play, Unlink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { ConnectedAccountItem } from "@/features/brand-settings/types";
import { AutomationTooltip } from "@/features/dashboard/components/automation-tooltip";
import type { ToggleAutomationRequest } from "@/features/dashboard/types";
import { cn } from "@/lib/utils";
import { AccountAvatar } from "./account-avatar";
import { PageFeatureToggle } from "./page-feature-toggle";

export function ConnectedAccountCard({
  item,
  isTogglingFor,
}: {
  item: ConnectedAccountItem;
  isTogglingFor: (match: Partial<ToggleAutomationRequest>) => boolean;
}) {
  const {
    name,
    subtitle,
    avatarUrl,
    avatarFallbackClass,
    PlatformIcon,
    badge,
    status,
    pageTokenId,
    onToggle,
    onDisconnect,
    isDisconnecting,
    cardTestId,
    automationMasterTestId,
    disconnectTestId,
    featureToggleIdSuffix,
  } = item;

  const isGenOn = status?.isAutoGenerationEnabled ?? false;
  const isPubOn = status?.isAutoPublishEnabled ?? false;
  const isReplyOn = status?.isAutoReplyPublishForComment ?? false;
  const allOn = isGenOn && isPubOn && isReplyOn;
  const noneOn = !isGenOn && !isPubOn && !isReplyOn;
  const isMasterLoading = pageTokenId ? isTogglingFor({ userPageTokenId: pageTokenId }) : false;

  return (
    <div
      className="p-4 sm:p-5 bg-primary/5 rounded-xl border border-primary/10 dark:border-primary/20 shadow-xs space-y-4"
      data-testid={cardTestId}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <AccountAvatar
            name={name}
            avatarUrl={avatarUrl}
            avatarFallbackClass={avatarFallbackClass}
            PlatformIcon={PlatformIcon}
          />
          <div className="min-w-0">
            <p className="font-medium text-sm sm:text-base truncate">{name}</p>
            {badge}
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {status && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isMasterLoading}
                    onClick={() => onToggle("all", noneOn)}
                    className={cn(
                      "h-8 px-3 rounded-full text-xs font-medium",
                      allOn
                        ? "text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:text-emerald-400 dark:border-emerald-700 dark:hover:bg-emerald-900/20"
                        : noneOn
                          ? "text-red-600 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-700 dark:hover:bg-red-900/20"
                          : "text-amber-600 border-amber-300 hover:bg-amber-50 dark:text-amber-400 dark:border-amber-700 dark:hover:bg-amber-900/20",
                    )}
                    data-testid={automationMasterTestId}
                  >
                    {isMasterLoading ? (
                      <Loader2 className="h-3 w-3 animate-spin mr-1" />
                    ) : noneOn ? (
                      <Play className="h-3 w-3 mr-1" />
                    ) : (
                      <Pause className="h-3 w-3 mr-1" />
                    )}
                    <span className="relative">
                      <span className="invisible">Resume All</span>
                      <span className="absolute inset-0">{noneOn ? "Resume All" : "Pause All"}</span>
                    </span>
                  </Button>
                </TooltipTrigger>
                <AutomationTooltip
                  title="Account automation"
                  level={allOn ? "all" : noneOn ? "none" : "partial"}
                  featureBreakdown={
                    !allOn && !noneOn ? { generation: isGenOn, publishing: isPubOn, autoReply: isReplyOn } : undefined
                  }
                  clarification={
                    noneOn
                      ? "No automation is running for this account."
                      : allOn
                        ? "All automation features are running."
                        : undefined
                  }
                />
              </Tooltip>
            </TooltipProvider>
          )}
          <Button
            onClick={onDisconnect}
            disabled={isDisconnecting}
            variant="outline"
            className="h-8 px-3 rounded-full text-xs font-medium text-destructive border-destructive/30 hover:bg-destructive/10"
            data-testid={disconnectTestId}
          >
            {isDisconnecting ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Unlink className="h-3 w-3 mr-1" />}
            Disconnect
          </Button>
        </div>
      </div>

      {/* Automation feature toggles */}
      {status && pageTokenId && (
        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-border/40">
          <TooltipProvider>
            <PageFeatureToggle
              label="Generation"
              isEnabled={isGenOn}
              isLoading={isTogglingFor({ userPageTokenId: pageTokenId, enableAutoGeneration: !isGenOn })}
              onToggle={() => onToggle("generation", !isGenOn)}
              tooltipDescription={
                isGenOn
                  ? "Aisha is actively creating content drafts for this account."
                  : "Aisha will not create content drafts until resumed."
              }
              actionHint={
                isGenOn
                  ? "Clicking this button will stop automatic content creation."
                  : "Clicking this button will enable automatic content creation."
              }
              testId={`toggle-generation-${featureToggleIdSuffix}`}
            />
            <PageFeatureToggle
              label="Publishing"
              isEnabled={isPubOn}
              isLoading={isTogglingFor({ userPageTokenId: pageTokenId, enableAutoPublish: !isPubOn })}
              onToggle={() => onToggle("publish", !isPubOn)}
              tooltipDescription={
                isPubOn
                  ? "Aisha is actively publishing scheduled content."
                  : "Aisha will not publish content until resumed."
              }
              actionHint={
                isPubOn
                  ? "Clicking this button will stop automatic publishing."
                  : "Clicking this button will enable automatic publishing."
              }
              testId={`toggle-publish-${featureToggleIdSuffix}`}
            />
            <PageFeatureToggle
              label="Auto Reply"
              isEnabled={isReplyOn}
              isLoading={isTogglingFor({ userPageTokenId: pageTokenId, enableAutoReply: !isReplyOn })}
              onToggle={() => onToggle("reply", !isReplyOn)}
              tooltipDescription={
                isReplyOn
                  ? "Aisha is actively replying to comments on this account."
                  : "Aisha will not reply to comments until resumed."
              }
              actionHint={
                isReplyOn
                  ? "Clicking this button will stop automatic replies."
                  : "Clicking this button will enable automatic replies."
              }
              testId={`toggle-reply-${featureToggleIdSuffix}`}
            />
          </TooltipProvider>
        </div>
      )}
    </div>
  );
}
