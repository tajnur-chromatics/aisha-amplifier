"use client";

import { cn } from "@/lib/utils";

export type PostFilterType = "ai-generated" | "published" | "scheduled";

interface PostStatusTabsProps {
  activeFilter: PostFilterType;
  onFilterChange: (filter: PostFilterType) => void;
}

export function PostStatusTabs({
  activeFilter,
  onFilterChange,
}: PostStatusTabsProps) {
  const tabs: { value: PostFilterType; label: string }[] = [
    { value: "ai-generated", label: "AI Generated" },
    { value: "published", label: "Published" },
    // { value: "scheduled", label: "Scheduled" },
  ];

  return (
    <div className="inline-flex items-center gap-1 p-1 h-[3.0625rem] bg-[#B1BFDA]/20 dark:bg-white/5 rounded-full max-w-min">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onFilterChange(tab.value)}
          className={cn(
            "h-[2.5625rem] py-[0.625rem] px-4 rounded-full text-base leading-none transition-all duration-200 whitespace-nowrap",
            activeFilter === tab.value
              ? "font-medium bg-white/55 text-primary shadow-sm dark:bg-white/10 cursor-pointer"
              : "font-normal bg-transparent text-muted-foreground hover:text-foreground cursor-pointer"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
