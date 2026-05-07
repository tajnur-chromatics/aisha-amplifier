import { Info } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { BrandConfigurationFormValues } from "@/features/brand/validation/brand-configuration.schema";
import { CONTENT_GUARDRAILS } from "@/features/brand/utils/constants/brand-configuration.constants";
import { TagInput } from "@/components/common/tag-input";
import type {
  ContentGuardrailsSectionProps,
  GuardrailKey,
} from "@/features/brand/types/brand-configuration.types";

export function ContentGuardrailsSection({
  isSubmitting,
}: ContentGuardrailsSectionProps) {
  const { watch, setValue } = useFormContext<BrandConfigurationFormValues>();

  const sensitiveTopics = watch("sensitiveTopics");
  const forbiddenTopics = watch("forbiddenTopics");

  return (
    <>
      {/* Content Guardrails Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Label className="font-medium text-foreground">
              Content Guardrails
            </Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-4 h-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>AI will flag or avoid content matching these criteria</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <TagInput
          label="Sensitive Topics"
          placeholder="Add topic..."
          tags={sensitiveTopics}
          onTagsChange={(topics) => setValue("sensitiveTopics", topics)}
          disabled={isSubmitting}
        />

        <TagInput
          label="Forbidden Topics"
          placeholder="Add forbidden topic..."
          tags={forbiddenTopics}
          onTagsChange={(topics) => setValue("forbiddenTopics", topics)}
          disabled={isSubmitting}
        />
      </div>

      {/* Detection Settings */}
      <div className="space-y-3">
        <Label className="font-medium text-foreground">
          Detection Settings
        </Label>
        <div className="grid xl:grid-cols-2 gap-2">
          {CONTENT_GUARDRAILS.map((item) => {
            const checked = watch(item.key);
            return (
              <div
                key={item.key}
                className={cn(
                  "flex items-center justify-between p-3 rounded-xl border transition-all",
                  checked
                    ? "bg-white dark:bg-white/10 border-primary/30"
                    : "bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10",
                )}
              >
                <span className="text-sm text-foreground">{item.label}</span>
                <Switch
                  checked={checked}
                  onCheckedChange={(v) => setValue(item.key as GuardrailKey, v)}
                  disabled={isSubmitting}
                  className="data-[state=checked]:bg-primary"
                />
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
