"use client";

import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";
import { type AnimatedTab, AnimatedTabs } from "@/components/ui/animated-tabs";
import { cn } from "@/lib/utils";
import type { CalendarTabId } from "../types";
import { CALENDAR_TABS } from "../types";

interface CalendarTabNavProps {
  activeTab: CalendarTabId;
  onTabChange: (tab: CalendarTabId) => void;
  centered?: boolean;
}

const calendarAnimatedTabs: AnimatedTab<CalendarTabId>[] = CALENDAR_TABS.map((tab) => ({
  ...tab,
  icon: tab.id === "ai-planning" ? <NewAiIcon className="w-4 h-4 text-primary" /> : undefined,
}));

export function CalendarTabNav({ activeTab, onTabChange, centered }: CalendarTabNavProps) {
  return (
    <AnimatedTabs
      tabs={calendarAnimatedTabs}
      activeTab={activeTab}
      onTabChange={onTabChange}
      className={cn("bg-[#ededef] dark:bg-muted p-0.5 overflow-x-auto no-scrollbar", centered && "justify-center")}
    />
  );
}
