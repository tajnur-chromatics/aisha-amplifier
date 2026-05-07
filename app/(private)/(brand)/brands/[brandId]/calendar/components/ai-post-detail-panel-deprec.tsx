"use client";

import { useState } from "react";
import {
  Calendar,
  Sparkles,
  Pencil,
  RefreshCw,
  Check,
  CalendarClock,
  Loader2,
  X,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import type { AIPostDetail, AIPlatform } from "../hooks/use-ai-planning-deprec";

interface AIPostDetailPanelProps {
  detail: AIPostDetail;
  onClose: () => void;
  onRegenerate?: (postingPlanId: number) => Promise<void>;
  onEditSave?: (postingPlanId: number, newPlanGoal: string) => Promise<void>;
  isRegenerating?: boolean;
}

const PLATFORM_LOGOS: Record<
  AIPlatform,
  React.ComponentType<{ className?: string }>
> = {
  facebook: FacebookLogo,
  instagram: InstagramLogo,
  tiktok: TikTokLogo,
};

const PLATFORM_LABELS: Record<AIPlatform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
};

const _POST_TYPE_LABELS: Record<string, string> = {
  reel: "Reel",
  post: "Post",
  photo: "Photo",
  video: "Video",
};

export function AIPostDetailPanel({
  detail,
  onClose,
  onRegenerate,
  onEditSave,
  isRegenerating,
}: AIPostDetailPanelProps) {
  const PlatformLogo = PLATFORM_LOGOS[detail.platform];
  const [isEditing, setIsEditing] = useState(false);
  const [editedPlanGoal, setEditedPlanGoal] = useState(detail.planGoal);
  const [isSaving, setIsSaving] = useState(false);
  const [isCaptionExpanded, setIsCaptionExpanded] = useState(false);

  // Check if caption is long enough to need truncation (roughly 150 chars or 3 lines)
  const shouldTruncateCaption = detail.caption.length > 150;

  const handleStartEdit = () => {
    setEditedPlanGoal(detail.planGoal);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedPlanGoal(detail.planGoal);
  };

  const handleSaveEdit = async () => {
    if (!editedPlanGoal.trim() || !detail.postingPlanId || !onEditSave) return;

    setIsSaving(true);
    try {
      await onEditSave(detail.postingPlanId, editedPlanGoal);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRegenerate = async () => {
    if (!detail.postingPlanId || !onRegenerate) return;
    await onRegenerate(detail.postingPlanId);
  };

  return (
    <div className="h-full bg-[#F6F6F6] dark:bg-card flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-3.5 border-b border-border">
        <div className="flex items-center gap-2">
          {/* Brand avatar with platform badge */}
          <div className="relative h-11 w-11 shrink-0">
            <div className="h-11 w-11 rounded-full bg-muted overflow-hidden">
              <div className="h-full w-full flex items-center justify-center text-sm font-semibold text-muted-foreground bg-gradient-to-br from-orange-400 to-red-500 text-white">
                {detail.brandName.charAt(0)}
              </div>
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-background flex items-center justify-center shadow-sm">
              <PlatformLogo className="h-2.5 w-2.5" />
            </div>
          </div>

          {/* Brand info */}
          <div className="flex flex-col gap-1.5">
            <p className="text-xl font-semibold text-primary leading-none">
              {detail.brandName}
            </p>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">
                {detail.brandName} &bull; {PLATFORM_LABELS[detail.platform]}
              </span>
              {/* Post type badge - commented out: postType not in API response */}
              {/* <span className="text-[10px] text-info font-normal">
                {POST_TYPE_LABELS[detail.postType] ?? detail.postType}
              </span> */}
            </div>
          </div>
        </div>

        {/* Status + close */}
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full bg-background dark:bg-accent text-sm font-semibold text-info">
            <Calendar className="h-3.5 w-3.5" />
            Scheduled
          </span>
          <button
            onClick={onClose}
            className="h-10 w-10 rounded-full bg-background dark:bg-accent flex items-center justify-center hover:bg-muted transition-colors cursor-pointer"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-auto p-4 space-y-3">
        {/* Plan Content Card */}
        <div className="rounded-[20px] overflow-hidden bg-gradient-to-br from-violet-500/10 to-orange-400/10 dark:from-violet-500/20 dark:to-orange-400/20 border border-border">
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-info" />
                <span className="text-sm font-semibold text-primary">AI Plan</span>
              </div>
              {/* Edit / Regenerate buttons in header (when not editing) */}
              {!isEditing && detail.postingPlanId && (
                <div className="flex gap-2">
                  <button
                    onClick={handleStartEdit}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-full border border-gray-200 dark:border-gray-600 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                  <button
                    onClick={handleRegenerate}
                    disabled={isRegenerating}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-full border border-gray-200 dark:border-gray-600 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {isRegenerating ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3 h-3" />
                    )}
                    {isRegenerating ? "Regenerating..." : "Regenerate"}
                  </button>
                </div>
              )}
            </div>
            {/* Editable content */}
            {isEditing ? (
              <div className="space-y-3">
                <textarea
                  value={editedPlanGoal}
                  onChange={(e) => setEditedPlanGoal(e.target.value)}
                  className="w-full p-3 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
                  rows={4}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveEdit}
                    disabled={isSaving}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-full disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {isSaving ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Check className="w-3 h-3" />
                    )}
                    {isSaving ? "Saving..." : "Save"}
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    disabled={isSaving}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p
                  className={cn(
                    "text-base text-primary font-medium leading-relaxed transition-all duration-300 ease-in-out",
                    !isCaptionExpanded && shouldTruncateCaption && "line-clamp-3"
                  )}
                >
                  {detail.caption}
                </p>
                {shouldTruncateCaption && (
                  <button
                    onClick={() => setIsCaptionExpanded(!isCaptionExpanded)}
                    className="flex items-center gap-1 text-xs font-medium text-info hover:text-info/80 transition-colors cursor-pointer"
                  >
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform duration-300",
                        isCaptionExpanded && "rotate-180"
                      )}
                    />
                    {isCaptionExpanded ? "Show less" : "Show more"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Scheduled Time card */}
        <div className="bg-background dark:bg-accent rounded-xl p-3.5 space-y-3.5">
          <div className="flex items-center gap-2.5">
            <CalendarClock className="h-[18px] w-[18px] text-muted-foreground" />
            <span className="text-sm font-semibold text-primary">
              Scheduled Time
            </span>
          </div>

          <div className="space-y-3">
            {/* Date */}
            <div className="bg-muted/50 dark:bg-muted rounded-xl p-3.5 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
              <p className="text-lg font-semibold text-primary">
                {detail.scheduledDate}
              </p>
              {/* Time ranges - commented out: not in API response */}
              {/* <p className="text-base text-muted-foreground font-medium">
                {detail.timeRanges}
              </p> */}
            </div>

            {/* Goal + AI Confidence row - commented out: not in API response */}
            {/* <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/50 dark:bg-muted rounded-xl p-3.5 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] space-y-2">
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-semibold text-muted-foreground">
                    Goal
                  </span>
                </div>
                <p className="text-base font-semibold text-primary">
                  {detail.goal}
                </p>
              </div>
              <div className="bg-muted/50 dark:bg-muted rounded-xl p-3.5 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] space-y-2">
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-semibold text-muted-foreground">
                    AI Confidence
                  </span>
                </div>
                <p className="text-base font-semibold text-primary">
                  {detail.aiConfidence}%
                </p>
              </div>
            </div> */}

            {/* Predicted Engagement - commented out: not in API response */}
            {/* <div className="bg-muted/50 dark:bg-muted rounded-2xl p-3.5 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-semibold text-muted-foreground">
                    Predicted Engagement
                  </span>
                </div>
                <span className="text-xs font-semibold text-info bg-info/5 px-2 py-1 rounded-xl">
                  {detail.predictedEngagement}%
                </span>
              </div>
              <div className="relative w-full h-1.5 rounded-xl bg-black/10 dark:bg-white/10">
                <div
                  className="absolute inset-y-0 left-0 rounded-xl bg-info"
                  style={{ width: `${detail.predictedEngagement}%` }}
                />
              </div>
            </div> */}
          </div>
        </div>

        {/* AI Insight - commented out: duplicates planGoal, not a separate field in API */}
        {/* <div className="rounded-xl border border-info/50 bg-info/5 px-3.5 py-3 space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-info" />
            <span className="text-sm font-semibold text-primary">
              AI Insight
            </span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {detail.aiInsight}
          </p>
        </div> */}
      </div>

    </div>
  );
}
