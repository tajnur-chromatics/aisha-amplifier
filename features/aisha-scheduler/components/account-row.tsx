"use client";

import { addHours, format, subHours } from "date-fns";
import { Calendar as CalendarIcon, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TimePicker12h } from "@/components/ui/time-picker";
import type {
  AccountSelection,
  AiSuggestion,
  AiTimeOption,
  TimingMode,
} from "@/features/aisha-scheduler/types/schedule.types";
import { cn } from "@/lib/utils";
import { ConfidenceIndicator } from "./confidence-indicator";

type AiAnalysisStatus = "idle" | "analyzing" | "no-data";

interface AccountRowProps {
  mappingKey: string;
  accountName: string;
  isChecked: boolean;
  timingMode: TimingMode;
  selection?: AccountSelection;
  userPageTokenId: number;
  aiTimeOptions: AiTimeOption[];
  aiSuggestion: AiSuggestion | null;
  aiAnalysisStatus?: AiAnalysisStatus;
  onToggle: () => void;
  onTimeSelect: (iso: string) => void;
  onManualDateChange: (date: Date | undefined) => void;
  onManualTimeChange: (time: string) => void;
}

export function AccountRow({
  mappingKey,
  accountName,
  isChecked,
  timingMode,
  selection,
  aiTimeOptions,
  aiSuggestion,
  aiAnalysisStatus = "idle",
  onToggle,
  onTimeSelect,
  onManualDateChange,
  onManualTimeChange,
}: AccountRowProps) {
  const [calendarOpen, setCalendarOpen] = useState(false);

  const selectedConfidence = useMemo(() => {
    if (!selection?.whenToPublish) return 0;
    return aiTimeOptions.find((opt) => opt.value === selection.whenToPublish)?.confidence ?? 0;
  }, [selection?.whenToPublish, aiTimeOptions]);

  return (
    <div className="rounded-lg border bg-[#F4F5F6] dark:bg-white/10 p-3">
      <div className="min-h-[66px] rounded-lg border bg-[#F4F5F6] dark:bg-white/10 p-3 space-y-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center justify-between mb-0">
          <div className="flex items-center gap-2">
            <Checkbox id={mappingKey} className="cursor-pointer" checked={isChecked} onCheckedChange={onToggle} />
            <label htmlFor={mappingKey} className="text-sm font-medium cursor-pointer">
              {accountName}
            </label>
          </div>
        </div>

        {isChecked && (
          <div className="pt-1 ">
            {timingMode === "ai" ? (
              <div>
                {aiTimeOptions.length > 0 ? (
                  <Select value={selection?.whenToPublish ?? ""} onValueChange={onTimeSelect}>
                    <SelectTrigger className="w-full h-9 text-xs">
                      <SelectValue placeholder="Select optimal time" />
                    </SelectTrigger>
                    <SelectContent>
                      {aiTimeOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          <div className="flex items-center justify-between gap-3 w-full">
                            <span>{opt.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : aiAnalysisStatus === "analyzing" ? (
                  <p className="text-xs text-muted-foreground">
                    AI is analyzing your account - switch to Manual to schedule now
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className={cn(
                          "flex-1 h-9 justify-start text-left font-normal text-xs",
                          !selection?.manualDate && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                        {selection?.manualDate ? format(selection.manualDate, "dd MMM yyyy") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={selection?.manualDate}
                        onSelect={(date) => {
                          onManualDateChange(date);
                          setCalendarOpen(false);
                        }}
                        disabled={{ before: new Date() }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <TimePicker12h value={selection?.manualTime ?? ""} onChange={onManualTimeChange} />
                </div>
                {aiSuggestion && (
                  <div
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border",
                      aiSuggestion.matches ? "bg-green-500/5 border-green-500/15" : "bg-primary/5 border-primary/15",
                    )}
                  >
                    <Sparkles
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        aiSuggestion.matches ? "text-green-600 dark:text-green-400" : "text-primary",
                      )}
                    />
                    <p
                      className={cn(
                        "text-xs",
                        aiSuggestion.matches ? "text-green-600 dark:text-green-400" : "text-primary",
                      )}
                    >
                      {aiSuggestion.text}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      {isChecked && timingMode === "ai" && selection?.whenToPublish && (
        <div className="mt-2 bg-white dark:bg-white/5 rounded-lg p-4">
          <div className="flex items-center gap-1">
            <NewAiIcon className="h-4 w-4 text-primary" />
            <span className="text-xs text-primary font-medium">AI Optimal Time</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl mt-3">{format(new Date(selection.whenToPublish), "dd MMM, hh:mm a")}</h1>
              <p className="text-sm">
                Best Window: {format(subHours(new Date(selection.whenToPublish), 1), "hh:mm a")} -{" "}
                {format(addHours(new Date(selection.whenToPublish), 1), "hh:mm a")}
              </p>
            </div>
            <div className="">
              <ConfidenceIndicator confidence={selectedConfidence} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
