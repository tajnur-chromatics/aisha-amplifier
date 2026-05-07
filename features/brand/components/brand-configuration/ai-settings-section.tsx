import { Info } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AutonomyType, CommentReplyPreference } from "@/features/brand/types";
import type { AiSettingsSectionProps } from "@/features/brand/types/brand-configuration.types";
import {
  AUTONOMY_OPTIONS,
  COMMENT_REPLY_PREFERENCE_OPTIONS,
  FREQUENCY_OPTIONS,
} from "@/features/brand/utils/constants/brand-configuration.constants";
import type { BrandConfigurationFormValues } from "@/features/brand/validation/brand-configuration.schema";
import { cn } from "@/lib/utils";

export function AiSettingsSection({ isSubmitting }: AiSettingsSectionProps) {
  const { watch, setValue, control } = useFormContext<BrandConfigurationFormValues>();

  const commentReplyPreference = watch("commentReplyPreference");
  const selectedReplyPref = COMMENT_REPLY_PREFERENCE_OPTIONS.find((o) => o.value === commentReplyPreference);

  const autonomyType = watch("autonomyType");
  const maxDailyPosts = watch("maxDailyPosts");
  const selectedAutonomy = AUTONOMY_OPTIONS.find((o) => o.value === autonomyType);

  return (
    <>
      {/* Autonomy Type */}
      <div className="space-y-2">
        <Label className="font-medium text-foreground">Autonomy</Label>
        <Select
          value={String(autonomyType)}
          onValueChange={(v) => setValue("autonomyType", Number(v) as AutonomyType)}
          disabled={isSubmitting}
        >
          <SelectTrigger className="h-auto w-full px-4 py-7 rounded-xl bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10 cursor-pointer">
            <SelectValue>
              <div className="text-left pr-2">
                <p className="font-medium">{selectedAutonomy?.label}</p>
                <p className="text-sm text-muted-foreground">{selectedAutonomy?.description}</p>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {AUTONOMY_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={String(option.value)} className="cursor-pointer">
                <div>
                  <p className="font-medium">{option.label}</p>
                  <p className="text-sm text-muted-foreground">{option.description}</p>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Comment Reply Preference */}
      <div className="space-y-2">
        <Label className="font-medium text-foreground">Comment Reply Preference</Label>
        <Select
          value={String(commentReplyPreference)}
          onValueChange={(v) => setValue("commentReplyPreference", Number(v) as CommentReplyPreference)}
          disabled={isSubmitting}
        >
          <SelectTrigger className="h-auto w-full px-4 py-7 rounded-xl bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10 cursor-pointer">
            <SelectValue>
              <div className="text-left pr-2">
                <p className="font-medium">{selectedReplyPref?.label}</p>
                <p className="text-sm text-muted-foreground">{selectedReplyPref?.description}</p>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {COMMENT_REPLY_PREFERENCE_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={String(option.value)} className="cursor-pointer">
                <div>
                  <p className="font-medium">{option.label}</p>
                  <p className="text-sm text-muted-foreground">{option.description}</p>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Posting Frequency */}
      <div className="space-y-2">
        <Label className="font-medium text-foreground">Posting Frequency</Label>
        <div className="grid xl:grid-cols-3 gap-2">
          {FREQUENCY_OPTIONS.map((option) => (
            <button
              key={option.maxPosts}
              type="button"
              onClick={() => setValue("maxDailyPosts", option.maxPosts)}
              disabled={isSubmitting}
              className={cn(
                "p-3 rounded-xl border-2 text-center transition-all cursor-pointer",
                maxDailyPosts === option.maxPosts
                  ? "bg-primary border-primary text-white"
                  : "bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10 text-foreground hover:border-gray-300",
                isSubmitting && "opacity-50 cursor-not-allowed",
              )}
            >
              <div className="flex items-center justify-center gap-1 font-medium">
                <option.icon className="w-4 h-4" />
                {option.label}
              </div>
              <p
                className={cn(
                  "text-xs mt-1",
                  maxDailyPosts === option.maxPosts ? "text-white/80" : "text-muted-foreground",
                )}
              >
                {option.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Creativity Range */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Label className="font-medium text-foreground">Creativity Range</Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-4 h-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs space-y-1.5 p-3">
                  <p className="font-medium">Creativity Range</p>
                  <ul className="list-disc pl-4 space-y-1 text-xs">
                    <li>
                      <span className="font-medium">0-20%:</span> Minimal variation - stays strictly within your brand
                      voice and guidelines.
                    </li>
                    <li>
                      <span className="font-medium">20-50%:</span> Moderate variation - explores new angles while
                      respecting your page preferences.
                    </li>
                    <li>
                      <span className="font-medium">50%+:</span> High variation - generates original content with full
                      creative freedom.{" "}
                      <span className="font-semibold">
                        This might generate a completely new face for your brand's influencer.
                      </span>
                    </li>
                  </ul>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <span className="text-sm font-semibold px-3 py-1 rounded-full bg-primary-foreground/20 text-primary">
            {watch("creativityRange")}%
          </span>
        </div>
        <p className="text-xs text-muted-foreground">Lower values produce more accurate, brand-aligned content.</p>
        <Controller
          control={control}
          name="creativityRange"
          render={({ field }) => (
            <Slider
              value={[field.value]}
              onValueChange={([v]) => field.onChange(v)}
              max={100}
              step={1}
              disabled={isSubmitting}
              className="[&_[data-slot=range]]:bg-primary **:[[role=slider]]:bg-white **:[[role=slider]]:border-2 **:[[role=slider]]:border-primary"
            />
          )}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>On-brand</span>
          <span>Balanced</span>
          <span>Experimental</span>
        </div>
      </div>

      {/* Risk Sensitivity */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Label className="font-medium text-foreground">Risk Sensitivity</Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-4 h-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    Sets how closely the AI sticks to your brand guardrails. Lower values keep content safe and
                    predictable; higher values let the AI push boundaries and tackle edgier topics.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <span className="text-sm font-semibold px-3 py-1 rounded-full bg-primary-foreground/20 text-primary">
            {watch("riskSensitivity")}%
          </span>
        </div>
        <Controller
          control={control}
          name="riskSensitivity"
          render={({ field }) => (
            <Slider
              value={[field.value]}
              onValueChange={([v]) => field.onChange(v)}
              max={100}
              step={1}
              disabled={isSubmitting}
              className="[&_[data-slot=range]]:bg-primary **:[[role=slider]]:bg-white **:[[role=slider]]:border-2 **:[[role=slider]]:border-primary"
            />
          )}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Safe</span>
          <span>Moderate</span>
          <span>Bold</span>
        </div>
      </div>
    </>
  );
}
