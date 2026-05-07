"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, RefreshCw } from "lucide-react";

interface AdminDashboardHeaderProps {
  title?: string;
  subTitle?: string;
  selectedDays?: number;
  selectedHours?: number;
  onDaysChange: (days: number) => void;
  onRefresh: () => void;
  isLoading?: boolean;
  showBadge?: boolean;
  dayOptions?: Array<{ value: string; label: string }>;
}

const DEFAULT_DAY_OPTIONS = [
  { value: "7", label: "Last 7 Days" },
  { value: "14", label: "Last 14 Days" },
  { value: "30", label: "Last 30 Days" },
  { value: "60", label: "Last 60 Days" },
  { value: "90", label: "Last 90 Days" },
];

export function AdminDashboardHeader({
  title,
  selectedDays,
  onDaysChange,
  onRefresh,
  isLoading = false,
  dayOptions = DEFAULT_DAY_OPTIONS,
}: AdminDashboardHeaderProps) {
  return (
    <>
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Showing data for the last {selectedDays} days
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground hidden sm:block" />
          <Select
            value={selectedDays?.toString()}
            onValueChange={(value) => onDaysChange(parseInt(value))}
          >
            <SelectTrigger className="w-[140px] sm:w-[180px] bg-card">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              {dayOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Refresh Button */}
          <Button
            onClick={onRefresh}
            variant="outline"
            size="default"
            className="gap-2 bg-white/40"
            disabled={isLoading}
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">
              {isLoading ? "Refreshing..." : "Refresh"}
            </span>
          </Button>
        </div>
      </div>
    </>
  );
}
