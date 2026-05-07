import { useMemo } from "react";
import { type AnimatedTab, AnimatedTabs } from "@/components/ui/animated-tabs";
import { BRAND_LIST_TABS } from "@/features/brand/utils/constants/brands.constants";

interface DesktopTabBarProps {
  activeTab: number;
  highlightedTab: number | null;
  onTabClick: (tabIndex: number) => void;
}

export default function DesktopTabBar({ activeTab, highlightedTab, onTabClick }: DesktopTabBarProps) {
  const tabs: AnimatedTab<number>[] = useMemo(
    () =>
      BRAND_LIST_TABS.map((tab, i) => ({
        id: i,
        label: tab.label,
      })),
    [],
  );

  return (
    <div className="hidden xl:block">
      <AnimatedTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={onTabClick}
        className="bg-[#FEF0F0] dark:bg-white/5"
        activeTabClassName="text-gray-900 dark:text-white"
        inactiveTabClassName="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        tabClassName={
          highlightedTab !== null ? `${highlightedTab === activeTab ? "animate-tab-highlight" : ""}` : undefined
        }
      />
    </div>
  );
}
