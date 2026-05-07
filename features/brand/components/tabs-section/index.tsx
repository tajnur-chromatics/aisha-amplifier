"use client";

import DesktopTabBar from "./desktop-tab-bar";
import MobileSelectDropdown from "./mobile-select-dropdown";

interface TabsSectionProps {
  activeTab: number;
  highlightedTab: number | null;
  onTabClick: (tabIndex: number) => void;
  setHighlightedTab: (tabIndex: number) => void;
}

export default function TabsSection({
  activeTab,
  highlightedTab,
  onTabClick,
  setHighlightedTab,
}: TabsSectionProps) {
  return (
    <>
      <MobileSelectDropdown
        activeTab={activeTab}
        setActiveTab={onTabClick}
        setHighlightedTab={setHighlightedTab}
      />
      <DesktopTabBar
        activeTab={activeTab}
        highlightedTab={highlightedTab}
        onTabClick={onTabClick}
      />
    </>
  );
}
