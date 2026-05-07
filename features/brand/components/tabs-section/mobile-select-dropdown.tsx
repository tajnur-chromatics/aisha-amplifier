"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BRAND_LIST_TABS } from "@/features/brand/utils/constants/brands.constants";
import { useCallback } from "react";

interface MobileSelectDropdownProps {
  activeTab: number;
  setActiveTab: (tabIndex: number) => void;
  setHighlightedTab: (tabIndex: number) => void;
}

export default function MobileSelectDropdown({
  activeTab,
  setActiveTab,
  setHighlightedTab,
}: MobileSelectDropdownProps) {
  const handleValueChange = useCallback(
    (value: string) => {
      const idx = Number(value);
      setActiveTab(idx);
      setHighlightedTab(idx);
    },
    [setActiveTab, setHighlightedTab],
  );

  return (
    <div className="xl:hidden w-full">
      <Select value={String(activeTab)} onValueChange={handleValueChange}>
        <SelectTrigger className="w-full rounded-xl bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 shadow-sm">
          <SelectValue placeholder="Filter brands" />
        </SelectTrigger>
        <SelectContent className="rounded-xl">
          {BRAND_LIST_TABS.map((tab, i) => (
            <SelectItem
              key={tab.label}
              value={String(i)}
              className="rounded-lg"
            >
              {tab.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
