"use client";

import { Search, Trash2, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ASSET_STATUS_LABELS, AssetStatus, CreatedBySource } from "../types";

interface PlatformOption {
  value: CreatedBySource | null;
  label: string;
  icon: React.ReactNode;
}

const PLATFORM_OPTIONS: PlatformOption[] = [
  { value: null, label: "All", icon: null },
  { value: CreatedBySource.UserUpload, label: "Uploaded", icon: <Upload className="h-3.5 w-3.5" /> },
  { value: CreatedBySource.FacebookDataCollection, label: "Facebook", icon: <FacebookLogo className="h-3.5 w-3.5" /> },
  {
    value: CreatedBySource.InstagramDataCollection,
    label: "Instagram",
    icon: <InstagramLogo className="h-3.5 w-3.5" />,
  },
];

interface AssetFiltersToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: AssetStatus | null;
  onStatusFilterChange: (status: AssetStatus | null) => void;
  platformFilter: CreatedBySource | null;
  onPlatformFilterChange: (platform: CreatedBySource | null) => void;

  /** Selection actions - shown when assets are selected */
  selectedCount?: number;
  onBulkDelete?: () => void;
  onClearSelection?: () => void;
}

export function AssetFiltersToolbar({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  platformFilter,
  onPlatformFilterChange,
  selectedCount = 0,
  onBulkDelete,
  onClearSelection,
}: AssetFiltersToolbarProps) {
  const [localSearch, setLocalSearch] = useState(searchTerm);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Proper debounce with cleanup
  useEffect(() => {
    timerRef.current = setTimeout(() => {
      if (localSearch !== searchTerm) {
        onSearchChange(localSearch);
      }
    }, 400);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- debounce should only fire on localSearch change
  }, [localSearch]);

  // Sync from parent when cleared externally
  useEffect(() => {
    setLocalSearch(searchTerm);
  }, [searchTerm]);

  return (
    <div data-testid="asset-filters-toolbar" className="flex flex-wrap items-center gap-3">
      {/* Selection bar - visible when assets are selected */}
      {selectedCount > 0 && (
        <div className="flex items-center gap-2">
          <Button variant="destructive" size="sm" data-testid="bulk-delete-button" onClick={onBulkDelete}>
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
          <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">{selectedCount} selected</span>
          <button
            onClick={onClearSelection}
            className="ml-1 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Clear selection"
            data-testid="clear-selection"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="relative max-w-xs flex-1">
        <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          data-testid="asset-search-input"
          placeholder="Search assets..."
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          className="pl-9 pr-8"
        />
        {localSearch && (
          <button
            onClick={() => {
              setLocalSearch("");
              onSearchChange("");
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Platform filter */}
      <div
        data-testid="asset-platform-filter"
        aria-label="Filter by platform"
        className="flex items-center gap-1 rounded-lg border border-black/10 dark:border-white/10 p-1"
      >
        {PLATFORM_OPTIONS.map((option) => {
          const isActive = platformFilter === option.value;
          return (
            <button
              key={option.value ?? "all"}
              data-testid={`platform-filter-${option.value ?? "all"}`}
              onClick={() => onPlatformFilterChange(option.value)}
              aria-pressed={isActive}
              title={option.label}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                isActive
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground",
              )}
            >
              {option.icon}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>

      <Select
        value={statusFilter?.toString() ?? "all"}
        onValueChange={(val) => onStatusFilterChange(val === "all" ? null : (Number(val) as AssetStatus))}
      >
        <SelectTrigger data-testid="asset-status-filter" className="w-[150px]" aria-label="Filter by status">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {Object.entries(ASSET_STATUS_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
