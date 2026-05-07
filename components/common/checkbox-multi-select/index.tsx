"use client";

import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface MultiSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  disabledReason?: string;
}

interface CheckboxMultiSelectProps {
  options: MultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  isShowComingSoon?: boolean;
}

/**
 * Checkbox-based multi-select component
 * Different from tag-based multi-select, this shows all options as checkboxes
 */
export function CheckboxMultiSelect({
  options,
  value,
  onChange,
  label,
  placeholder,
  disabled = false,
  isShowComingSoon = true,
}: CheckboxMultiSelectProps) {
  const handleToggle = (optionValue: string, optionDisabled?: boolean) => {
    if (disabled || optionDisabled) return;

    const newValue = value.includes(optionValue) ? value.filter((v) => v !== optionValue) : [...value, optionValue];

    onChange(newValue);
  };

  return (
    <div className="space-y-3">
      {label && <Label className="text-sm font-medium">{label}</Label>}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isDisabled = disabled || option.disabled;
          const tooltipText = option.disabled ? option.disabledReason : undefined;

          const item = (
            <div
              key={option.value}
              className={cn(
                "flex items-center gap-[0.625rem] h-8 py-2 px-[0.625rem] rounded-lg bg-white/30 dark:bg-white/20 w-fit",
                isDisabled ? "cursor-not-allowed" : "cursor-pointer",
              )}
            >
              <Checkbox
                id={option.value}
                checked={value.includes(option.value)}
                onCheckedChange={() => handleToggle(option.value, option.disabled)}
                disabled={isDisabled}
                className="border-muted-foreground cursor-pointer"
              />
              <Label
                htmlFor={option.value}
                className={`text-sm font-normal ${
                  isDisabled ? "text-muted-foreground cursor-not-allowed" : "cursor-pointer"
                }`}
              >
                {option.label}
                {option.disabled && isShowComingSoon && " (Coming Soon)"}
              </Label>
            </div>
          );

          if (tooltipText) {
            return (
              <Tooltip key={option.value}>
                <TooltipTrigger asChild>{item}</TooltipTrigger>
                <TooltipContent>{tooltipText}</TooltipContent>
              </Tooltip>
            );
          }

          return item;
        })}
      </div>
      {value.length === 0 && placeholder && <p className="text-sm text-muted-foreground">{placeholder}</p>}
    </div>
  );
}

// Export with both names for compatibility during migration
export { CheckboxMultiSelect as MultiSelect };
