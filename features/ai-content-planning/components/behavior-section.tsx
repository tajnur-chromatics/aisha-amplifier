"use client";

import { Info, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useUpdateBrand } from "@/features/brand/hooks/use-update-brand";
import type { Brand } from "@/features/brand/types";
import { AutonomyType } from "@/features/brand/types";
import { AUTONOMY_OPTIONS, FREQUENCY_OPTIONS } from "@/features/brand/utils/constants/brand-configuration.constants";
import { cn } from "@/lib/utils";

const SLIDER_CLASS = `w-full
  **:data-[slot=slider-range]:bg-[#EF4444]
  **:data-[slot=slider-thumb]:bg-[#EF4444]
  **:data-[slot=slider-thumb]:border-white
  **:data-[slot=slider-thumb]:border-2
  **:data-[slot=slider-track]:bg-gray-300
  dark:**:data-[slot=slider-track]:bg-white/10`;

interface BehaviorSectionProps {
  brand: Brand;
  brandId: number;
}

export function BehaviorSection({ brand, brandId }: BehaviorSectionProps) {
  const router = useRouter();
  const { mutate, isLoading } = useUpdateBrand();

  const [autonomy, setAutonomy] = useState(brand.autonomyType ?? AutonomyType.SemiAutomatic);
  const [frequency, setFrequency] = useState(brand.maxDailyPosts ?? 5);
  const [creativity, setCreativity] = useState(brand.creativityRange ?? 0);
  const [risk, setRisk] = useState(brand.riskSensitivity ?? 50);

  const save = useCallback(
    (overrides: Partial<Brand>) => {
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

  const autonomyLabel = AUTONOMY_OPTIONS.find((o) => o.value === autonomy)?.label ?? "Co-Pilot";

  const frequencyOption = FREQUENCY_OPTIONS.find((o) => o.maxPosts === frequency);

  return (
    <div data-testid="behavior-section">
      <div className="flex items-baseline justify-between mb-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
          Behavior
          {isLoading && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
        </h2>
        <button
          type="button"
          onClick={() => router.push(`/brands/${brandId}/settings`)}
          className="text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
          data-testid="all-settings-link"
        >
          All Settings →
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Autonomy */}
        <div className="rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-5">
            <span className="text-sm font-semibold text-foreground">Autonomy</span>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-400/12 text-emerald-700 dark:text-emerald-400">
              {autonomyLabel}
            </span>
          </div>
          <SegmentedControl
            options={AUTONOMY_OPTIONS.map((o) => ({
              value: o.value,
              label: o.label,
              sub: o.description.split(".")[0],
            }))}
            value={autonomy}
            onChange={(val) => {
              setAutonomy(val as AutonomyType);
              save({ autonomyType: val });
            }}
            disabled={isLoading}
          />
        </div>

        {/* Posting Frequency */}
        <div className="rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-5">
            <span className="text-sm font-semibold text-foreground">Posting Frequency</span>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary-foreground/20 text-primary">
              {frequencyOption?.label ?? "Professional"} · {frequency}/day
            </span>
          </div>
          <SegmentedControl
            options={FREQUENCY_OPTIONS.map((o) => ({
              value: o.maxPosts,
              label: o.label,
              sub: o.description,
            }))}
            value={frequency}
            onChange={(val) => {
              setFrequency(val);
              save({ maxDailyPosts: val });
            }}
            disabled={isLoading}
          />
        </div>

        {/* Creativity Range */}
        <div className="rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-5">
            <span className="text-sm font-semibold text-foreground flex items-center gap-1">
              Creativity Range
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="w-3.5 h-3.5 text-muted-foreground cursor-pointer" />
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
            </span>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary-foreground/20 text-primary">
              {creativity}%
            </span>
          </div>
          <p className="text-xs text-muted-foreground -mt-3 mb-3">
            Lower values produce more accurate, brand-aligned content.
          </p>
          <div className="mt-1">
            <Slider
              value={[creativity]}
              onValueChange={([v]) => setCreativity(v)}
              onValueCommit={([v]) => save({ creativityRange: v })}
              max={100}
              step={1}
              disabled={isLoading}
              className={SLIDER_CLASS}
              data-testid="creativity-range-slider"
            />
            <div className="flex justify-between text-[11px] text-muted-foreground font-medium mt-3">
              <span>On-brand</span>
              <span>Balanced</span>
              <span>Experimental</span>
            </div>
          </div>
        </div>

        {/* Risk Sensitivity */}
        <div className="rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-5">
            <span className="text-sm font-semibold text-foreground flex items-center gap-1">
              Risk Sensitivity
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild className="cursor-pointer">
                    <Info className="w-3.5 h-3.5 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      Sets how closely the AI sticks to your brand guardrails. Lower values keep content safe and
                      predictable; higher values let the AI push boundaries and tackle edgier topics.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </span>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary-foreground/20 text-primary">
              {risk}%
            </span>
          </div>
          <div className="mt-1">
            <Slider
              value={[risk]}
              onValueChange={([v]) => setRisk(v)}
              onValueCommit={([v]) => save({ riskSensitivity: v })}
              max={100}
              step={1}
              disabled={isLoading}
              className={SLIDER_CLASS}
              data-testid="risk-sensitivity-slider"
            />
            <div className="flex justify-between text-[11px] text-muted-foreground font-medium mt-3">
              <span>Safe</span>
              <span>Moderate</span>
              <span>Bold</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Segmented Control ---

interface SegmentOption {
  value: number;
  label: string;
  sub: string;
}

interface SegmentedControlProps {
  options: SegmentOption[];
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

function SegmentedControl({ options, value, onChange, disabled }: SegmentedControlProps) {
  return (
    <div className="relative flex gap-1">
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={cn(
              "relative flex-1 py-3 px-1.5 rounded-xl text-center cursor-pointer border-2 transition-all disabled:opacity-50",
              isActive
                ? "bg-primary border-primary"
                : "bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10 hover:border-gray-300",
            )}
          >
            <div
              className={cn(
                "text-sm font-semibold transition-colors duration-200",
                isActive ? "text-white" : "text-foreground",
              )}
            >
              {opt.label}
            </div>
            <div
              className={cn(
                "text-[10px] mt-0.5 font-medium transition-colors duration-200",
                isActive ? "text-white/80" : "text-muted-foreground",
              )}
            >
              {opt.sub}
            </div>
          </button>
        );
      })}
    </div>
  );
}
