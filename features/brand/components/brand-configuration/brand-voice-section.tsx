import { useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BrandDescriptionField } from "@/features/brand/components/brand-configuration/brand-description-field";
import type { BrandVoiceSectionProps } from "@/features/brand/types/brand-configuration.types";
import { CATEGORIES } from "@/features/brand/types/brand-configuration.types";
import { BRAND_VOICE_OPTIONS } from "@/features/brand/utils/constants/brand-configuration.constants";
import type { BrandConfigurationFormValues } from "@/features/brand/validation/brand-configuration.schema";
import { cn } from "@/lib/utils";

/**
 * Category, description, target audience, and brand voice are grouped together
 * because they all directly influence AI content generation and remain visible
 * even when hideBasicInfo=true (onboarding flow still needs them).
 */
export function BrandVoiceSection({ isSubmitting, showCategoryAndDescription, brandId }: BrandVoiceSectionProps) {
  const { watch, setValue } = useFormContext<BrandConfigurationFormValues>();

  const selectedCategory = watch("selectedCategory");
  const customCategory = watch("customCategory");
  const brandVoice = watch("brandVoice");
  const targetAudience = watch("targetAudience");

  const isOthersSelected = selectedCategory === "Others";

  // Pre-select "Professional" if no brand voice is set
  useEffect(() => {
    if (!brandVoice) {
      setValue("brandVoice", "Professional");
    }
  }, [brandVoice, setValue]);

  return (
    <>
      {showCategoryAndDescription && (
        <>
          {/* Brand Category */}
          <div className="space-y-2">
            <Label className="font-medium text-foreground">Brand Category</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    if (selectedCategory === category) {
                      setValue("selectedCategory", null);
                      setValue("customCategory", "");
                      return;
                    }
                    setValue("selectedCategory", category);
                    if (category !== "Others") {
                      setValue("customCategory", "");
                    }
                  }}
                  disabled={isSubmitting}
                  className={cn(
                    "px-4 py-2 rounded-lg border text-sm font-normal transition-all cursor-pointer",
                    selectedCategory === category
                      ? "border-primary bg-primary/10 text-primary"
                      : "bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10 text-foreground hover:border-gray-300",
                    isSubmitting && "opacity-50 cursor-not-allowed",
                  )}
                >
                  {category}
                </button>
              ))}
            </div>

            {isOthersSelected && (
              <Input
                placeholder="Enter your category name"
                value={customCategory}
                onChange={(e) => setValue("customCategory", e.target.value)}
                disabled={isSubmitting}
                className="h-12 rounded-xl bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10 text-foreground hover:border-gray-300 mt-3"
              />
            )}
          </div>

          {/* Brand Description */}
          <BrandDescriptionField isSubmitting={isSubmitting} brandId={brandId} rows={4} />
        </>
      )}

      {/* Brand Voice */}
      <div className="space-y-2">
        <Label className="font-medium text-foreground">Brand Voice</Label>
        <div className="flex flex-wrap gap-2">
          {BRAND_VOICE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setValue("brandVoice", option.value)}
              disabled={isSubmitting}
              className={cn(
                "px-4 py-2 rounded-lg border text-sm font-normal transition-all cursor-pointer",
                brandVoice === option.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10 text-foreground hover:border-gray-300",
                isSubmitting && "opacity-50 cursor-not-allowed",
              )}
            >
              <div className="text-left">
                <p className="font-medium">{option.value}</p>
                <p
                  className={cn(
                    "text-xs mt-0.5",
                    brandVoice === option.value ? "text-primary/70" : "text-muted-foreground",
                  )}
                >
                  {option.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Target Audience */}
      <div className="space-y-2">
        <Label htmlFor="targetAudience" className="font-medium text-foreground">
          Target Audience
        </Label>
        {/* Manual onChange instead of register() — we need to enforce the 300-char
            limit on every keystroke, which register() doesn't support */}
        <Textarea
          id="targetAudience"
          data-testid="target-audience-input"
          placeholder="Describe your target audience..."
          value={targetAudience}
          onChange={(e) => {
            if (e.target.value.length <= 300) {
              setValue("targetAudience", e.target.value);
            }
          }}
          disabled={isSubmitting}
          rows={3}
          maxLength={300}
          className="rounded-xl bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10 resize-none"
        />
        <p className="text-xs text-muted-foreground text-right">{targetAudience.length}/300</p>
      </div>
    </>
  );
}
