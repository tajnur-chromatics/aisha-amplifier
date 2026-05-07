import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import SparkleCluster from "@/assets/icons/sparkle-cluster";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useBrandContext } from "@/context/brand-context";
import { useRegenerateBrandDescription } from "@/features/brand/hooks";
import { cn } from "@/lib/utils";

interface BrandDescriptionFieldProps {
  isSubmitting: boolean;
  brandId?: number | null;
  rows?: number;
  placeholder?: string;
  className?: string;
  showLabel?: boolean;
}

export function BrandDescriptionField({
  isSubmitting,
  brandId: brandIdProp,
  rows = 3,
  placeholder = "Tell us about your brand...",
  className,
  showLabel = true,
}: BrandDescriptionFieldProps) {
  const { watch, setValue, formState } = useFormContext();

  const { brandIdFromUrl } = useBrandContext();
  const { regenerateAsync, isLoading: isRegenerating } = useRegenerateBrandDescription();

  const brandId = brandIdProp ?? brandIdFromUrl;
  const currentDescription = watch("description") ?? "";

  // Snapshot of the description taken the instant the user clicks "AI rewrite".
  // This is the value we restore on Cancel — no other tracking needed.
  const snapshotRef = useRef<string | null>(null);

  // Whether the textarea currently shows unsaved AI-generated content.
  const [hasPendingRegeneration, setHasPendingRegeneration] = useState(false);

  // After a successful form save, the pending regeneration is no longer pending.
  useEffect(() => {
    if (formState.isSubmitSuccessful && hasPendingRegeneration) {
      snapshotRef.current = null;
      setHasPendingRegeneration(false);
    }
  }, [formState.isSubmitSuccessful, hasPendingRegeneration]);

  // Handle regenerate brand description
  const handleRegenerate = useCallback(async () => {
    if (!brandId) return;

    // Capture the current value synchronously before the async call
    snapshotRef.current = currentDescription;

    try {
      const response = await regenerateAsync({
        brandId,
        brandDesc: currentDescription || "",
      });
      setValue("description", response, { shouldDirty: true });
      setHasPendingRegeneration(true);
    } catch {
      // Snapshot is only consumed when hasPendingRegeneration is true,
      // so on failure we just clear it.
      snapshotRef.current = null;
    }
  }, [brandId, regenerateAsync, currentDescription, setValue]);

  // Handle cancel — restore the snapshot taken right before regeneration
  const handleCancelRegeneration = useCallback(() => {
    if (snapshotRef.current !== null) {
      setValue("description", snapshotRef.current, { shouldDirty: true });
    }
    snapshotRef.current = null;
    setHasPendingRegeneration(false);
  }, [setValue]);

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        {showLabel && (
          <Label htmlFor="description" className="font-medium text-foreground">
            Brand Description
          </Label>
        )}
        <div className="flex items-center gap-2 sm:order-2 order-1">
          {/* AI rewrite button - first on mobile, second on desktop */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleRegenerate}
            disabled={isSubmitting || isRegenerating || !brandId || !currentDescription}
            className="h-7 px-2 text-primary transition-all duration-200 disabled:opacity-40 gap-1.5"
          >
            <SparkleCluster
              className={cn("w-3.5 h-3.5 transition-all duration-200", isRegenerating && "animate-pulse scale-120")}
            />
            <span className="text-sm font-medium">AI rewrite</span>
          </Button>

          {/* Cancel button - second on mobile, first on desktop */}
          {hasPendingRegeneration && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelRegeneration}
                  disabled={isSubmitting || isRegenerating}
                  className="h-7 px-2 text-black/70 dark:text-white/70 transition-all duration-200 gap-1.5"
                >
                  <X className="w-3.5 h-3.5" />
                  <span className="text-sm">Cancel</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">
                <p className="text-xs">Revert to previous description</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
      <Textarea
        id="description"
        data-testid="brand-description-input"
        placeholder={placeholder}
        disabled={isSubmitting}
        rows={rows}
        className={cn(
          "rounded-xl bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10 resize-none transition-all duration-200",
          className,
        )}
        value={currentDescription}
        onChange={(e) => setValue("description", e.target.value, { shouldDirty: true })}
      />
    </div>
  );
}
