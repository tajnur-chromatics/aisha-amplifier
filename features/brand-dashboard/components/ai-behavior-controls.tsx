"use client";

import { ArrowUpRight, Info, Loader2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useUpdateBrand } from "@/features/brand/hooks/use-update-brand";
import type { Brand } from "@/features/brand/types";
import { AutonomyType } from "@/features/brand/types";
import { AUTONOMY_OPTIONS, FREQUENCY_OPTIONS } from "@/features/brand/utils/constants/brand-configuration.constants";
import { useShowAiTraining } from "@/hooks/use-show-ai-training";
import { cn } from "@/lib/utils";

const SLIDER_CLASS = `w-full
      **:data-[slot=slider-range]:bg-[#EF4444]
      **:data-[slot=slider-thumb]:bg-[#EF4444]
      **:data-[slot=slider-thumb]:border-white
      **:data-[slot=slider-thumb]:border-2
      **:data-[slot=slider-track]:bg-gray-300
      dark:**:data-[slot=slider-track]:bg-white/10`;

interface AiBehaviorControlsProps {
  brand: Brand | undefined;
  brandId: number | undefined;
}

export function AiBehaviorControls({ brand, brandId }: AiBehaviorControlsProps) {
  const { mutate, isLoading } = useUpdateBrand();
  const showAiTraining = useShowAiTraining();

  // Uncontrolled local state — initialized from brand, then fully owned by the component
  const [autonomy, setAutonomy] = useState(brand?.autonomyType ?? AutonomyType.SemiAutomatic);
  const [frequency, setFrequency] = useState(brand?.maxDailyPosts ?? 5);
  const [creativity, setCreativity] = useState(brand?.creativityRange ?? 0);
  const [risk, setRisk] = useState(brand?.riskSensitivity ?? 50);

  const save = useCallback(
    (overrides: Partial<Brand>) => {
      if (!brand) return;
      mutate({
        ...brand,
        autonomyType: autonomy,
        maxDailyPosts: frequency,
        creativityRange: creativity,
        riskSensitivity: risk,
        ...overrides,
      });
    },
    [brand, mutate, autonomy, frequency, creativity, risk],
  );

  const handleAutonomyChange = useCallback(
    (value: string) => {
      const newValue = Number(value) as AutonomyType;
      setAutonomy(newValue);
      save({ autonomyType: newValue });
    },
    [save],
  );

  const handleFrequencyChange = useCallback(
    (maxPosts: number) => {
      if (frequency === maxPosts) return;
      setFrequency(maxPosts);
      save({ maxDailyPosts: maxPosts });
    },
    [save, frequency],
  );

  const handleCreativityCommit = useCallback(
    (values: number[]) => {
      save({ creativityRange: values[0] });
    },
    [save],
  );

  const handleRiskCommit = useCallback(
    (values: number[]) => {
      save({ riskSensitivity: values[0] });
    },
    [save],
  );

  const selectedAutonomy = AUTONOMY_OPTIONS.find((o) => o.value === autonomy);

  return (
    <div className="col-span-1 xl:col-span-2 bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 rounded-xl p-3">
      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-xl font-medium">
          AI Behavior Controls
          {isLoading && (
            <Loader2 className="w-4 h-4 animate-spin text-gray-500" data-testid="ai-behavior-saving-indicator" />
          )}
          <Tooltip>
            <TooltipTrigger asChild className="cursor-pointer">
              <Info className="w-5 h-5 text-gray-500" />
            </TooltipTrigger>
            <TooltipContent>
              <p>
                {showAiTraining
                  ? "Your brand identity, preferences, and AI training settings."
                  : "Your brand identity, preferences, and AI settings."}
              </p>
            </TooltipContent>
          </Tooltip>
        </h1>
      </div>
      <div className="mt-3">
        {/* Autonomy Selector */}
        <p className="mb-2">Autonomy</p>
        <Select value={String(autonomy)} onValueChange={handleAutonomyChange} disabled={isLoading || !brand}>
          <SelectTrigger
            className="h-auto w-full px-4 py-8 rounded-xl bg-white dark:bg-white/10 border-gray-200 dark:border-gray-200/10 mb-3"
            data-testid="autonomy-select"
          >
            <SelectValue>
              <div className="text-left pr-2">
                <p className="font-medium">{selectedAutonomy?.label ?? "Co-Pilot"}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedAutonomy?.description ??
                    "AI drafts, you publish. Every post lands in your drafts for review before going live."}
                </p>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {AUTONOMY_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={String(option.value)} className="cursor-pointer">
                <div>
                  <p className="font-medium">{option.label}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{option.description}</p>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Posting Frequency */}
        <p className="mb-2">Posting Frequency</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {FREQUENCY_OPTIONS.map((opt) => {
            const isActive = frequency === opt.maxPosts;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleFrequencyChange(opt.maxPosts)}
                disabled={isLoading || !brand}
                className={cn(
                  "flex flex-col justify-center items-center gap-1 p-3 rounded-xl transition-colors cursor-pointer",
                  isActive ? "bg-[#EF4444]" : "bg-white dark:bg-white/10 hover:bg-gray-50 dark:hover:bg-white/15",
                  (isLoading || !brand) && "opacity-50 cursor-not-allowed",
                )}
                data-testid={`frequency-option-${opt.label.toLowerCase()}`}
              >
                <h5 className={cn("flex items-center text-sm gap-1", isActive ? "text-white" : "")}>
                  <opt.icon className={cn("w-3 h-3", isActive ? "" : "text-gray-500 dark:text-gray-300")} />
                  {opt.label}
                </h5>
                <p className={cn("text-xs", isActive ? "text-gray-200" : "text-gray-500 dark:text-gray-400")}>
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Creativity Range */}
        <div className="flex items-center justify-between mt-4 mb-2">
          <p className="flex items-center gap-2">
            Creativity Range{" "}
            <Tooltip>
              <TooltipTrigger asChild className="cursor-pointer">
                <Info className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              </TooltipTrigger>
              <TooltipContent>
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
          </p>
          <span className="text-sm font-semibold px-3 py-1 rounded-full bg-primary-foreground/20 text-primary">
            {creativity}%
          </span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
          Lower values produce more accurate, brand-aligned content.
        </p>
        <div className="w-full">
          <Slider
            value={[creativity]}
            onValueChange={([v]) => setCreativity(v)}
            onValueCommit={handleCreativityCommit}
            max={100}
            step={1}
            disabled={isLoading || !brand}
            className={SLIDER_CLASS}
            data-testid="creativity-range-slider"
          />
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mt-3">
          <span>On-brand</span>
          <span>Balanced</span>
          <span>Experimental</span>
        </div>

        {/* Risk Sensitivity */}
        <div className="flex items-center justify-between mt-4 mb-3">
          <p className="flex items-center gap-2">
            Risk Sensitivity{" "}
            <Tooltip>
              <TooltipTrigger asChild className="cursor-pointer">
                <Info className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  Sets how closely the AI sticks to your brand guardrails. Lower values keep content safe and
                  predictable; higher values let the AI push boundaries and tackle edgier topics.
                </p>
              </TooltipContent>
            </Tooltip>
          </p>
          <span className="text-sm font-semibold px-3 py-1 rounded-full bg-primary-foreground/20 text-primary">
            {risk}%
          </span>
        </div>
        <div className="w-full">
          <Slider
            value={[risk]}
            onValueChange={([v]) => setRisk(v)}
            onValueCommit={handleRiskCommit}
            max={100}
            step={1}
            disabled={isLoading || !brand}
            className={SLIDER_CLASS}
            data-testid="risk-sensitivity-slider"
          />
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mt-3">
          <span>Safe</span>
          <span>Moderate</span>
          <span>Bold</span>
        </div>
        {brandId && (
          <div className="mt-8 mb-2">
            <Link href={`/brands/${brandId}/settings`} className="w-full transition-colors">
              <Button variant={"secondary"} className="w-full rounded-xl">
                All Settings <ArrowUpRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
