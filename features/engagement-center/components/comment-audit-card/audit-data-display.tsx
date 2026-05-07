"use client";

import React from "react";
import { cn } from "@/lib/utils";

// Data Field Component
interface DataFieldProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  isHighlighted?: boolean;
}

export function DataField({
  icon,
  label,
  value,
  isHighlighted,
}: DataFieldProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-2 text-xs rounded-lg px-2.5 py-2",
        isHighlighted
          ? "bg-primary/10 dark:bg-primary/20"
          : "bg-muted/40 dark:bg-muted/20",
      )}
    >
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0 flex-1 text-left">
        <span className="font-medium text-muted-foreground">{label}</span>
        <p className="text-foreground/90 wrap-break-word mt-0.5 leading-relaxed">
          {value}
        </p>
      </div>
    </div>
  );
}

// Change comparison component for showing old vs new
interface ChangeComparisonProps {
  label: string;
  oldValue: string | null | undefined;
  newValue: string;
  icon: React.ReactNode;
}

export function ChangeComparison({
  label,
  oldValue,
  newValue,
  icon,
}: ChangeComparisonProps) {
  if (!oldValue) {
    return (
      <DataField icon={icon} label={label} value={newValue} isHighlighted />
    );
  }

  return (
    <div className="text-xs rounded-lg bg-muted/40 dark:bg-muted/20 px-2.5 py-2 text-left">
      <div className="flex gap-2 mb-2">
        <span className="text-muted-foreground">{icon}</span>
        <span className="font-medium text-muted-foreground">{label}</span>
      </div>
      <div className="space-y-2 pl-5">
        <div className="flex items-start gap-2">
          <span className="text-[10px] font-medium text-green-500 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-1.5 py-0.5 rounded shrink-0">
            NEW
          </span>
          <p className="text-foreground/90 wrap-break-word leading-relaxed">
            {newValue}
          </p>
        </div>
        <div className="flex items-start gap-2">
          <span className="text-[10px] font-medium text-red-500 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-1.5 py-0.5 rounded shrink-0">
            OLD
          </span>
          <p className="text-foreground/60 line-through wrap-break-word leading-relaxed">
            {oldValue}
          </p>
        </div>
      </div>
    </div>
  );
}
