"use client";

import { AnimatedTabs } from "@/components/ui/animated-tabs";
import type { ContentStudioTabId } from "../types";
import { CONTENT_STUDIO_TABS } from "../types";

interface ContentStudioTabNavProps {
  activeTab: ContentStudioTabId;
  onTabChange: (tab: ContentStudioTabId) => void;
}

export function ContentStudioTabNav({ activeTab, onTabChange }: ContentStudioTabNavProps) {
  return <AnimatedTabs tabs={CONTENT_STUDIO_TABS} activeTab={activeTab} onTabChange={onTabChange} />;
}
