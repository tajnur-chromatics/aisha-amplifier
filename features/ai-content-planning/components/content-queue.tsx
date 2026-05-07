"use client";

import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useContentQueue } from "../hooks/use-content-queue";
import { ContentQueueItem } from "./content-queue-item";

export function ContentQueue() {
  const { dayGroups, totalCount, isLoading } = useContentQueue();

  if (isLoading) return null;
  if (dayGroups.length === 0) return null;

  return (
    <div data-testid="content-queue">
      <div className="flex items-baseline justify-between mb-6">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight">Content Queue</h2>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground">Upcoming from this plan</h3>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-muted text-muted-foreground">
            {totalCount} {totalCount === 1 ? "item" : "items"}
          </span>
        </div>

        {dayGroups.map((group) => (
          <div key={group.label}>
            {/* Day separator */}
            <div
              className={cn(
                "px-5 py-2.5 text-[11px] font-bold uppercase tracking-widest border-b border-border flex items-center gap-2",
                group.isCreating
                  ? "bg-red-50 dark:bg-red-500/5 text-red-600 dark:text-red-400"
                  : "bg-muted/50 text-muted-foreground",
              )}
            >
              {group.isCreating && <Sparkles className="size-3.5 animate-pulse" />}
              {group.label}
            </div>

            {/* Items */}
            {group.items.map((item) => (
              <ContentQueueItem key={item.id} item={item} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
