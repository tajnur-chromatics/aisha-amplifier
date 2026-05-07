"use client";

import { Settings2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface BrandModeSettingsDropdownProps {
  brandMode: boolean;
  setBrandMode: (value: boolean) => void;
  /**
   * Visual style of the trigger button.
   * - "round" - h-9 w-9 fully rounded (used in the content-assistant conversation input)
   * - "square" - h-8 w-8 rounded-xl (used in the quick-chat input)
   */
  variant?: "round" | "square";
  /**
   * Ring color applied to the state indicator dot. Should match the container background
   * so the dot reads as a "notification" badge. Defaults to the card background.
   */
  dotRingClassName?: string;
  /**
   * Extra classes merged onto the trigger button. Useful for layout tweaks like mb-0.5.
   */
  triggerClassName?: string;
  /**
   * data-testid for the trigger button.
   */
  triggerTestId?: string;
  /**
   * data-testid for the inner row that contains the switch.
   */
  rowTestId?: string;
  /**
   * data-testid for the switch itself.
   */
  switchTestId?: string;
  /**
   * When true, the trigger button is disabled and the dropdown cannot be opened.
   */
  disabled?: boolean;
}

export function BrandModeSettingsDropdown({
  brandMode,
  setBrandMode,
  variant = "round",
  dotRingClassName = "ring-card",
  triggerClassName,
  triggerTestId = "brand-mode-settings-trigger",
  rowTestId = "brand-mode-dropdown-row",
  switchTestId = "brand-mode-switch",
  disabled = false,
}: BrandModeSettingsDropdownProps) {
  const isSquare = variant === "square";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={`Conversation settings. Brand mode is ${brandMode ? "on" : "off"}.`}
          data-testid={triggerTestId}
          className={cn(
            "relative shrink-0 inline-flex items-center justify-center border transition-all cursor-pointer",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
            "disabled:cursor-not-allowed disabled:opacity-40",
            isSquare ? "h-8 w-8 rounded-xl" : "h-9 w-9 rounded-full",
            brandMode
              ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/15"
              : "border-border bg-transparent text-muted-foreground hover:bg-muted/60",
            triggerClassName,
          )}
        >
          <Settings2 className="h-4 w-4" aria-hidden="true" />
          {/* State indicator dot - emerald when ON, gray when OFF */}
          <span
            className={cn(
              "absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 transition-colors",
              dotRingClassName,
              brandMode ? "bg-emerald-500" : "bg-muted-foreground/50",
            )}
            aria-hidden="true"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-64">
        <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
          Conversation Settings
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="flex items-start justify-between gap-3 px-2 py-2" data-testid={rowTestId}>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Brand Mode</span>
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                  brandMode
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {brandMode ? "On" : "Off"}
              </span>
            </div>
            <p className="mt-1 text-xs leading-snug text-muted-foreground">
              Tailor responses to your brand voice, style, and context.
            </p>
          </div>
          <Switch
            checked={brandMode}
            onCheckedChange={setBrandMode}
            aria-label="Toggle brand mode"
            data-testid={switchTestId}
          />
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
