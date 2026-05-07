"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { TimePicker12h } from "@/components/ui/time-picker";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Calendar as CalendarIcon, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import TikTokLogo from "@/assets/logos/tiktok";
import type { TimingMode } from "@/features/aisha-scheduler/types/schedule.types";

interface TikTokSectionProps {
  tiktokConnection: { displayName?: string; userTikTokTokenId?: number };
  tiktokSelected: boolean;
  timingMode: TimingMode;
  tiktokManualDate?: Date;
  tiktokManualTime: string;
  onToggle: () => void;
  onManualDateChange: (date: Date | undefined) => void;
  onManualTimeChange: (time: string) => void;
}

export function TikTokSection({
  tiktokConnection,
  tiktokSelected,
  timingMode,
  tiktokManualDate,
  tiktokManualTime,
  onToggle,
  onManualDateChange,
  onManualTimeChange,
}: TikTokSectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [calendarOpen, setCalendarOpen] = useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="flex items-center justify-between w-full p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <TikTokLogo className="h-5 w-5" />
            <span className="font-medium text-sm">TikTok</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">1 account</span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform",
                isOpen && "rotate-180",
              )}
            />
          </div>
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-2 pl-2">
          <div className="rounded-lg border bg-muted/30 p-3 space-y-2">
            <div className="flex items-center gap-2">
              <Checkbox
                id="tiktok-account"
                checked={tiktokSelected}
                onCheckedChange={onToggle}
              />
              <label
                htmlFor="tiktok-account"
                className="text-sm font-medium cursor-pointer"
              >
                {tiktokConnection.displayName || "TikTok Account"}
              </label>
            </div>

            {tiktokSelected && timingMode === "manual" && (
              <div className="pt-1 flex gap-2">
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className={cn(
                        "flex-1 h-9 justify-start text-left font-normal text-xs",
                        !tiktokManualDate && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                      {tiktokManualDate
                        ? format(tiktokManualDate, "dd MMM yyyy")
                        : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={tiktokManualDate}
                      onSelect={(date) => {
                        onManualDateChange(date);
                        setCalendarOpen(false);
                      }}
                      disabled={{ before: new Date() }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <TimePicker12h
                  value={tiktokManualTime}
                  onChange={onManualTimeChange}
                />
              </div>
            )}

            {tiktokSelected && timingMode === "ai" && (
              <div className="pt-1">
                <p className="text-xs text-muted-foreground">
                  AI optimal time not available for TikTok. Please use manual
                  mode to set a time.
                </p>
              </div>
            )}
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
