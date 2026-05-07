"use client";

import { Calendar as CalendarIcon, Check, Loader2, Plus } from "lucide-react";
import Image from "next/image";
import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  PLATFORM_CONFIG,
  PLATFORM_OPTIONS_BY_POST_TYPE,
} from "@/features/aisha-scheduler/constants/schedule.constants";
import type {
  AccountSelection,
  AiSuggestion,
  AiTimeOption,
  PlatformKey,
  ScheduleItem,
  TimingMode,
} from "@/features/aisha-scheduler/types/schedule.types";
import type { ConnectedPage } from "@/features/brand/types";
import type { PostType } from "@/features/scheduling/types";
import type { TikTokConnectionStatus } from "@/features/social-connections/tiktok/types";
import { cn } from "@/lib/utils";
import { PlatformSection } from "./platform-section";
import { TikTokSection } from "./tiktok-section";

interface ScheduleFormProps {
  postType: PostType;
  brand: { name: string; logoUrl?: string | null } | null;
  isLoadingPages: boolean;
  isLoadingTimes: boolean;
  hasAiRecommendations: boolean;
  isScheduling: boolean;
  currentSchedulingItem: { platform: string; accountName: string } | null;
  canSchedule: boolean;
  // Form state
  timingMode: TimingMode;
  selectedPlatforms: PlatformKey[];
  accountSelections: Record<string, AccountSelection>;
  tiktokSelected: boolean;
  tiktokWhenToPublish?: string;
  tiktokManualDate?: Date;
  tiktokManualTime: string;
  addPlatformOpen: boolean;
  platformConnectionStatus: Record<PlatformKey, boolean>;
  platformsProp?: string[];
  tiktokConnection: TikTokConnectionStatus | undefined;
  // Handlers
  setTimingMode: (mode: TimingMode) => void;
  setAddPlatformOpen: (open: boolean) => void;
  handleTogglePlatform: (platform: PlatformKey) => void;
  handleAccountToggle: (platform: PlatformKey, id: number) => void;
  handleAccountTimeSelect: (platform: PlatformKey, id: number, iso: string) => void;
  handleAccountManualDate: (platform: PlatformKey, id: number, date: Date | undefined) => void;
  handleAccountManualTime: (platform: PlatformKey, id: number, time: string) => void;
  setTiktokSelected: (selected: boolean) => void;
  setTiktokManualDate: (date: Date | undefined) => void;
  setTiktokManualTime: (time: string) => void;
  setTiktokWhenToPublish: (iso: string | undefined) => void;
  // Getters
  getAccountsForPlatform: (platform: PlatformKey) => ConnectedPage[];
  getAiTimeOptions: (id: number) => AiTimeOption[];
  getAiSuggestion: (id: number) => AiSuggestion | null;
  getAiAnalysisStatus?: (id: number) => "idle" | "analyzing" | "no-data";
  getWhenToPublish: (key: string) => string | null;
  // Actions
  onConfirm: (items: ScheduleItem[]) => Promise<void>;
  onCancel: () => void;
}

export function ScheduleForm({
  postType,
  brand,
  isLoadingPages,
  isLoadingTimes,
  hasAiRecommendations,
  isScheduling,
  currentSchedulingItem,
  canSchedule,
  timingMode,
  selectedPlatforms,
  accountSelections,
  tiktokSelected,
  tiktokManualDate,
  tiktokManualTime,
  addPlatformOpen,
  platformConnectionStatus,
  platformsProp,
  tiktokConnection,
  setTimingMode,
  setAddPlatformOpen,
  handleTogglePlatform,
  handleAccountToggle,
  handleAccountTimeSelect,
  handleAccountManualDate,
  handleAccountManualTime,
  setTiktokSelected,
  setTiktokManualDate,
  setTiktokManualTime,
  getAccountsForPlatform,
  getAiTimeOptions,
  getAiSuggestion,
  getAiAnalysisStatus,
  getWhenToPublish,
  onConfirm,
  onCancel,
}: ScheduleFormProps) {
  const availablePlatforms = PLATFORM_OPTIONS_BY_POST_TYPE[postType];

  const buildScheduleItems = (): ScheduleItem[] => {
    const items: ScheduleItem[] = [];

    // Non-TikTok items
    for (const platform of selectedPlatforms) {
      if (platform === "tiktok") continue;

      const accounts = getAccountsForPlatform(platform);
      for (const account of accounts) {
        const key = `${account.platform}-${account.userPageTokenId}`;
        const sel = accountSelections[key];
        if (!sel?.checked) continue;

        const whenToPublish = getWhenToPublish(key);
        if (!whenToPublish) continue;

        const accountName = platform === "instagram" ? `@${account.instagramUsername}` : account.pageName;

        items.push({
          platform,
          userPageTokenId: account.userPageTokenId,
          whenToPublish,
          accountName,
        });
      }
    }

    // TikTok item
    if (selectedPlatforms.includes("tiktok") && tiktokSelected && tiktokConnection?.userTikTokTokenId) {
      let whenToPublish: string | null = null;
      if (timingMode === "ai" && accountSelections) {
        // TikTok doesn't support AI timing currently
      } else if (timingMode === "manual" && tiktokManualDate && tiktokManualTime) {
        const [hours, minutes] = tiktokManualTime.split(":");
        const combined = new Date(tiktokManualDate);
        combined.setHours(parseInt(hours, 10));
        combined.setMinutes(parseInt(minutes, 10));
        combined.setSeconds(0);
        whenToPublish = combined.toISOString();
      }

      if (whenToPublish) {
        items.push({
          platform: "tiktok",
          userPageTokenId: tiktokConnection.userTikTokTokenId,
          whenToPublish,
          accountName: tiktokConnection.displayName || "TikTok Account",
        });
      }
    }

    return items;
  };

  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-5">
        {/* Brand section */}
        {brand && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border">
            {brand.logoUrl ? (
              <Image src={brand.logoUrl} alt={brand.name} width={36} height={36} className="rounded-md object-cover" />
            ) : (
              <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                {brand.name.charAt(0)}
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground">Brand</p>
              <p className="font-medium text-sm">{brand.name}</p>
            </div>
          </div>
        )}

        {/* Timing Mode */}
        <div>
          <Label className="text-sm font-semibold mb-3 block">Timing Mode</Label>
          <div className={cn("grid gap-3 overflow-hidden", hasAiRecommendations ? "grid-cols-2" : "grid-cols-1")}>
            {hasAiRecommendations && (
              <button
                type="button"
                onClick={() => setTimingMode("ai")}
                className={cn(
                  "p-3 rounded-lg border-2 text-left transition-colors cursor-pointer min-w-0",
                  timingMode === "ai"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground/30",
                )}
              >
                <div className="flex flex-wrap items-center gap-1 mb-1">
                  <NewAiIcon className="h-4 w-4 text-primary shrink-0" />
                  <span className="text-sm font-medium">AI optimized time</span>
                  <Badge
                    variant="outline"
                    className="text-[10px] px-1.5 py-0 bg-green-500/10 dark:bg-green-500/20 border border-green-600 dark:border-green-500 text-green-600 dark:text-green-400"
                  >
                    Recommended
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">AI uses your past performance and audience activity</p>
              </button>
            )}

            <button
              type="button"
              onClick={() => setTimingMode("manual")}
              className={cn(
                "p-3 rounded-lg border-2 text-left transition-colors cursor-pointer min-w-0",
                timingMode === "manual"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-muted-foreground/30",
              )}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium">Manual</span>
              </div>
              <p className="text-xs text-muted-foreground">Choose specific time for each post manually</p>
            </button>
          </div>
        </div>

        {/* Publishing to */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Label className="text-sm font-semibold">Publishing to</Label>
              {selectedPlatforms.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {selectedPlatforms.length} platform
                  {selectedPlatforms.length > 1 ? "s" : ""} selected
                </Badge>
              )}
            </div>
            {!platformsProp?.length && (
              <Popover open={addPlatformOpen} onOpenChange={setAddPlatformOpen}>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 h-auto py-1">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Platform
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-52 p-2" align="end">
                  <p className="text-xs font-medium text-muted-foreground px-2 pb-2">Select Platform</p>
                  <div className="space-y-1">
                    {availablePlatforms.map((platform) => {
                      const config = PLATFORM_CONFIG[platform];
                      const isSelected = selectedPlatforms.includes(platform);
                      const isConnected = platformConnectionStatus[platform];
                      return (
                        <button
                          key={platform}
                          type="button"
                          onClick={() => handleTogglePlatform(platform)}
                          disabled={!isConnected}
                          className={cn(
                            "flex items-center gap-2 w-full px-3 py-2.5 rounded-md text-sm transition-colors",
                            !isConnected ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
                            isConnected && isSelected
                              ? "bg-primary/10 text-primary"
                              : isConnected
                                ? "hover:bg-muted"
                                : "",
                          )}
                        >
                          <config.icon className="h-4 w-4" />
                          <span className="flex-1 text-left">{config.label}</span>
                          {!isConnected ? (
                            <span className="text-[10px] text-muted-foreground">Not connected</span>
                          ) : (
                            isSelected && <Check className="h-4 w-4 text-primary" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>

          {isLoadingPages || isLoadingTimes ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : selectedPlatforms.length === 0 ? (
            <div className="text-center py-8 text-sm text-muted-foreground">Select a platform to get started</div>
          ) : (
            <div className="space-y-3">
              {selectedPlatforms
                .filter((p) => p !== "tiktok")
                .map((platform) => (
                  <PlatformSection
                    key={platform}
                    platform={platform}
                    accounts={getAccountsForPlatform(platform)}
                    accountSelections={accountSelections}
                    timingMode={timingMode}
                    onAccountToggle={handleAccountToggle}
                    onTimeSelect={handleAccountTimeSelect}
                    onManualDateChange={handleAccountManualDate}
                    onManualTimeChange={handleAccountManualTime}
                    getAiTimeOptions={getAiTimeOptions}
                    getAiSuggestion={getAiSuggestion}
                    getAiAnalysisStatus={getAiAnalysisStatus}
                  />
                ))}

              {selectedPlatforms.includes("tiktok") && tiktokConnection?.isConnected && (
                <TikTokSection
                  tiktokConnection={tiktokConnection}
                  tiktokSelected={tiktokSelected}
                  timingMode={timingMode}
                  tiktokManualDate={tiktokManualDate}
                  tiktokManualTime={tiktokManualTime}
                  onToggle={() => setTiktokSelected(!tiktokSelected)}
                  onManualDateChange={setTiktokManualDate}
                  onManualTimeChange={setTiktokManualTime}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t space-y-3">
        {isScheduling && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>
              {currentSchedulingItem ? (
                <>
                  Now scheduling for:{" "}
                  <span className="font-medium text-foreground capitalize">{currentSchedulingItem.platform}</span>
                  {" — "}
                  <span className="font-medium text-foreground">{currentSchedulingItem.accountName}</span>
                </>
              ) : (
                <>
                  Saving <span className="font-medium text-foreground">{postType}</span>
                  ...
                </>
              )}
            </span>
          </div>
        )}
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onCancel} disabled={isScheduling}>
            Cancel
          </Button>
          <Button
            className="flex-1 bg-red-500 hover:bg-red-600 text-white"
            onClick={() => onConfirm(buildScheduleItems())}
            disabled={!canSchedule || isScheduling}
          >
            {isScheduling ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {currentSchedulingItem ? "Scheduling..." : "Saving..."}
              </>
            ) : (
              <>
                <CalendarIcon className="h-4 w-4 mr-2" />
                Confirm Schedule
              </>
            )}
          </Button>
        </div>
      </div>
    </>
  );
}
