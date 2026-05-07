"use client";

import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ContentTypeFilter, PlatformFilter, SortOption } from "../types";
import { CONTENT_TYPE_OPTIONS, PLATFORM_OPTIONS, SORT_OPTIONS } from "../types";

interface ContentStudioFiltersProps {
  selectedPlatform: PlatformFilter;
  onPlatformChange: (platform: PlatformFilter) => void;
  selectedType: ContentTypeFilter;
  onTypeChange: (type: ContentTypeFilter) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  isUnscheduledTab?: boolean;
}

const selectTriggerDesktop =
  "w-[120px]  !h-11 rounded-xl bg-white dark:bg-accent border-none font-medium text-sm text-[#20263a] dark:text-primary cursor-pointer transition-shadow duration-200 focus:shadow-md";

const selectTriggerMobile =
  "w-full !h-11 rounded-xl bg-white dark:bg-accent border-gray-200 dark:border-white/10 shadow-sm font-medium text-sm text-[#20263a] dark:text-primary cursor-pointer transition-shadow duration-200 focus:shadow-md focus:border-primary/30";

const selectItemTextClass = "min-w-0 truncate";
const selectItemRowClass = "flex min-w-0 items-center gap-2";

function PlatformSelect({
  value,
  onChange,
  triggerClass,
}: {
  value: PlatformFilter;
  onChange: (v: PlatformFilter) => void;
  triggerClass: string;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as PlatformFilter)}>
      <SelectTrigger className={triggerClass}>
        <SelectValue placeholder="Platform" />
      </SelectTrigger>
      <SelectContent className="rounded-xl">
        {PLATFORM_OPTIONS.map((option) => (
          <SelectItem key={option.id} value={option.id} className="cursor-pointer rounded-lg">
            {option.id === "all" ? (
              <span className={selectItemTextClass}>{option.label}</span>
            ) : (
              <div className={selectItemRowClass}>
                {option.id === "facebook" && <FacebookLogo className="h-4 w-4" />}
                {option.id === "instagram" && <InstagramLogo className="h-4 w-4" />}
                {option.id === "tiktok" && <TikTokLogo className="h-4 w-4" />}
                <span className={selectItemTextClass}>{option.label}</span>
              </div>
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function ContentTypeSelect({
  value,
  onChange,
  triggerClass,
}: {
  value: ContentTypeFilter;
  onChange: (v: ContentTypeFilter) => void;
  triggerClass: string;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as ContentTypeFilter)}>
      <SelectTrigger className={triggerClass}>
        <SelectValue placeholder="Type" />
      </SelectTrigger>
      <SelectContent className="rounded-xl">
        {CONTENT_TYPE_OPTIONS.map((option) => (
          <SelectItem key={option.id} value={option.id} className="cursor-pointer rounded-lg">
            <span className={selectItemTextClass}>{option.label}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function SortSelect({
  value,
  onChange,
  triggerClass,
}: {
  value: SortOption;
  onChange: (v: SortOption) => void;
  triggerClass: string;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as SortOption)}>
      <SelectTrigger className={triggerClass}>
        <SelectValue placeholder="Sort" />
      </SelectTrigger>
      <SelectContent className="rounded-xl">
        {SORT_OPTIONS.map((option) => (
          <SelectItem key={option.id} value={option.id} className="cursor-pointer rounded-lg">
            <span className={selectItemTextClass}>{option.label}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ContentStudioFilters({
  selectedPlatform,
  onPlatformChange,
  selectedType,
  onTypeChange,
  sortBy,
  onSortChange,
  isUnscheduledTab,
}: ContentStudioFiltersProps) {
  if (isUnscheduledTab) {
    return (
      <>
        <div className="hidden xl:flex items-center gap-2">
          <ContentTypeSelect value={selectedType} onChange={onTypeChange} triggerClass={selectTriggerDesktop} />
        </div>
        <div className="xl:hidden">
          <ContentTypeSelect value={selectedType} onChange={onTypeChange} triggerClass={selectTriggerMobile} />
        </div>
      </>
    );
  }

  return (
    <>
      {/* Desktop (lg+): inline row, fixed widths */}
      <div className="hidden xl:flex items-center gap-2">
        <PlatformSelect value={selectedPlatform} onChange={onPlatformChange} triggerClass={selectTriggerDesktop} />
        <ContentTypeSelect value={selectedType} onChange={onTypeChange} triggerClass={selectTriggerDesktop} />
        <SortSelect value={sortBy} onChange={onSortChange} triggerClass={selectTriggerDesktop} />
      </div>

      {/* Mobile / Tablet (< xl): 2-column grid */}
      <div className="xl:hidden">
        <div className="grid grid-cols-2 gap-2">
          <PlatformSelect value={selectedPlatform} onChange={onPlatformChange} triggerClass={selectTriggerMobile} />
          <ContentTypeSelect value={selectedType} onChange={onTypeChange} triggerClass={selectTriggerMobile} />
          <div className="col-span-2">
            <SortSelect value={sortBy} onChange={onSortChange} triggerClass={selectTriggerMobile} />
          </div>
        </div>
      </div>
    </>
  );
}
