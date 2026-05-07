"use client";

import { CALENDAR_TABS, CalendarTabId } from "@/app/(private)/(brand)/brands/[brandId]/calendar/types";
import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CalendarMobileTabNavProps {
  activeTab: CalendarTabId;
  onTabChange: (tab: CalendarTabId) => void;
}

export function CalendarMobileTabNav({ activeTab, onTabChange }: CalendarMobileTabNavProps) {
  const activeLabel = CALENDAR_TABS.find((t) => t.id === activeTab)?.label ?? "All";

  return (
    <Select value={activeTab} onValueChange={(value) => onTabChange(value as CalendarTabId)}>
      <SelectTrigger className="w-full h-10" data-testid="calendar-mobile-tab-select">
        <div className="flex items-center gap-1.5">
          {activeTab === "ai-planning" && <NewAiIcon className="w-4 h-4 text-pink-500" />}
          <SelectValue>{activeLabel}</SelectValue>
        </div>
      </SelectTrigger>
      <SelectContent>
        {CALENDAR_TABS.map((tab) => (
          <SelectItem key={tab.id} value={tab.id} data-testid={`calendar-mobile-tab-${tab.id}`}>
            <div className="flex items-center gap-1.5">
              {tab.id === "ai-planning" && <NewAiIcon className="w-4 h-4 text-pink-500" />}
              {tab.label}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
