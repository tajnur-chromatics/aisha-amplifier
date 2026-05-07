"use client";

import { useMemo } from "react";
import { usePostPlanning } from "@/features/dashboard/hooks/use-post-planning";
import type { PostPlanningItem } from "@/features/dashboard/types";
import type { ContentQueueDayGroup, ContentQueueItem } from "../types";

function formatTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";

    const hours = date.getHours();
    const minutes = date.getMinutes();

    // If midnight (00:00), the API likely hasn't set a specific time
    if (hours === 0 && minutes === 0) return "";

    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "";
  }
}

function formatDayLabel(dateString: string): string {
  if (!dateString) return "Unknown";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Unknown";

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dateOnly = date.toDateString();

  if (dateOnly === today.toDateString()) {
    return `Today · ${date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}`;
  }
  if (dateOnly === tomorrow.toDateString()) {
    return `Tomorrow · ${date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}`;
  }
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

function mapPlanToQueueItem(plan: PostPlanningItem): ContentQueueItem {
  const time = formatTime(plan.targetDate);

  return {
    id: `plan-${plan.postingPlanId}`,
    time: time || "Auto",
    title: plan.planGoal,
    platform: plan.platform,
    contentType: plan.isAiGenerated ? "AI Generated" : "Scheduled",
    status: "ready",
    meta: plan.isAiGenerated ? "Crafted by AISHA · Scheduled" : "Scheduled",
    sortDate: plan.targetDate,
  };
}

export function useContentQueue() {
  const { data: postPlans, isLoading: plansLoading } = usePostPlanning();

  const dayGroups = useMemo((): ContentQueueDayGroup[] => {
    const scheduledItems = (postPlans ?? []).map(mapPlanToQueueItem);

    // Sort chronologically by original date
    scheduledItems.sort((a, b) => {
      const parsedA = a.sortDate ? new Date(a.sortDate) : null;
      const parsedB = b.sortDate ? new Date(b.sortDate) : null;
      const timeA = parsedA && !Number.isNaN(parsedA.getTime()) ? parsedA.getTime() : Infinity;
      const timeB = parsedB && !Number.isNaN(parsedB.getTime()) ? parsedB.getTime() : Infinity;
      return timeA - timeB;
    });

    // Group by day
    const dayMap = new Map<string, ContentQueueItem[]>();

    for (const item of scheduledItems) {
      let dayKey = "Unknown";

      if (item.sortDate) {
        const parsedDate = new Date(item.sortDate);
        dayKey = Number.isNaN(parsedDate.getTime()) ? "Unknown" : parsedDate.toDateString();
      }

      if (!dayMap.has(dayKey)) {
        dayMap.set(dayKey, []);
      }
      dayMap.get(dayKey)!.push(item);
    }

    const groups: ContentQueueDayGroup[] = [];

    // Sort day keys chronologically, "Unknown" goes last
    const sortedDays = [...dayMap.entries()].sort(([a], [b]) => {
      const timeA = a === "Unknown" ? Infinity : new Date(a).getTime();
      const timeB = b === "Unknown" ? Infinity : new Date(b).getTime();
      return timeA - timeB;
    });

    for (const [_dayKey, items] of sortedDays) {
      // Find a representative date string for the day label
      const representative = items.find((i) => i.sortDate)?.sortDate ?? "";
      groups.push({
        label: formatDayLabel(representative),
        items,
      });
    }

    return groups;
  }, [postPlans]);

  const totalCount = dayGroups.reduce((sum, group) => sum + group.items.length, 0);

  return {
    dayGroups,
    totalCount,
    isLoading: plansLoading,
  };
}
