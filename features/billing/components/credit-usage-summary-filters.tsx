"use client";

import { format } from "date-fns";
import { CalendarIcon, Loader2, RotateCcw, SlidersHorizontal } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreditUsageSummaryFilters } from "@/features/billing/hooks/use-credit-usage-summary";
import {
  OPERATION_GROUP_LABELS,
  OPERATION_GROUPS,
  OperationGroup,
  TRANSACTION_TYPE_LABELS,
  TransactionType,
} from "@/features/billing/types/credit-usage-summary-types";
import { useBrands, useConnectedPages } from "@/features/brand/hooks";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";

interface CreditUsageSummaryFiltersBarProps {
  filters: CreditUsageSummaryFilters;
  hasActiveFilters: boolean;
  onFilterChange: (filters: CreditUsageSummaryFilters) => void;
  onClearFilters: () => void;
}

function FilterDatePicker({
  value,
  onChange,
  placeholder,
  maxDate,
  minDate,
}: {
  value?: string;
  onChange: (date?: string) => void;
  placeholder: string;
  maxDate?: Date;
  minDate?: Date;
}) {
  const dateValue = value ? parseBackendTimestamp(value) : undefined;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "h-9 w-full justify-start text-left font-normal sm:w-[180px]",
            !dateValue && "text-muted-foreground",
          )}
          data-testid="filter-date-picker"
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {dateValue ? format(dateValue, "MMM dd, yyyy") : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={dateValue}
          onSelect={(date) => onChange(date ? format(date, "yyyy-MM-dd") : undefined)}
          disabled={(date) => {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (maxDate) {
              const maxDateOnly = new Date(maxDate);
              maxDateOnly.setHours(0, 0, 0, 0);
              if (date > maxDateOnly) return true;
            }

            if (minDate) {
              const minDateOnly = new Date(minDate);
              minDateOnly.setHours(0, 0, 0, 0);
              if (date < minDateOnly) return true;
            }

            return date > today;
          }}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}

export function CreditUsageSummaryFiltersBar({
  filters,
  hasActiveFilters,
  onFilterChange,
  onClearFilters,
}: CreditUsageSummaryFiltersBarProps) {
  const { data: brands, isLoading: brandsLoading } = useBrands({ PageSize: 100 });
  const { data: socialTokens, isLoading: pagesLoading } = useConnectedPages(filters.brandId);

  // Flatten all connected pages from all social tokens
  const connectedPages =
    socialTokens?.flatMap((token) => token.connectedPages.filter((page) => page.isConnected)) ?? [];

  const updateFilter = <K extends keyof CreditUsageSummaryFilters>(key: K, value: CreditUsageSummaryFilters[K]) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const handleBrandChange = (val: string) => {
    if (val === "all") {
      // Clear both brand and page when brand is deselected
      onFilterChange({ ...filters, brandId: undefined, userPageTokenId: undefined });
    } else {
      // Clear page when brand changes
      onFilterChange({ ...filters, brandId: Number(val), userPageTokenId: undefined });
    }
  };

  return (
    <div
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm"
      data-testid="credit-usage-summary-filters"
    >
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="text-muted-foreground h-4 w-4" />
        <span className="text-sm font-medium">Filters</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearFilters}
          className={cn(
            "ml-auto h-7 gap-1.5 text-xs text-muted-foreground hover:text-foreground",
            !hasActiveFilters && "pointer-events-none invisible",
          )}
          data-testid="clear-filters-button"
        >
          <RotateCcw className="h-3 w-3" />
          Clear all
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        {/* Brand */}
        <Select value={filters.brandId?.toString() ?? "all"} onValueChange={handleBrandChange}>
          <SelectTrigger className="h-9 w-full cursor-pointer sm:w-[180px]" data-testid="filter-brand">
            <SelectValue placeholder="Brand" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="cursor-pointer">
              All brands
            </SelectItem>
            {brandsLoading && (
              <div className="flex items-center justify-center py-2">
                <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" />
              </div>
            )}
            {!brandsLoading && brands && brands.length > 0 && (
              <>
                <SelectSeparator />
                {brands.map((brand) => (
                  <SelectItem key={brand.brandId} value={brand.brandId.toString()} className="cursor-pointer">
                    <div className="flex items-center gap-2">
                      {brand.logoUrl ? (
                        <Image
                          src={brand.logoUrl}
                          alt={brand.name}
                          width={16}
                          height={16}
                          className="h-4 w-4 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="bg-primary/20 text-primary flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[7px] font-bold">
                          {brand.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      {brand.name}
                    </div>
                  </SelectItem>
                ))}
              </>
            )}
          </SelectContent>
        </Select>

        {/* Connected Page - depends on brand selection */}
        <Select
          value={filters.userPageTokenId?.toString() ?? "all"}
          onValueChange={(val) => updateFilter("userPageTokenId", val === "all" ? undefined : Number(val))}
          disabled={!filters.brandId}
        >
          <SelectTrigger
            className={cn(
              "h-9 w-full cursor-pointer sm:w-[200px]",
              !filters.brandId && "cursor-not-allowed opacity-50",
            )}
            data-testid="filter-page"
          >
            <SelectValue placeholder={filters.brandId ? "Connected page" : "Select brand first"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="cursor-pointer">
              All pages
            </SelectItem>
            {pagesLoading && (
              <div className="flex items-center justify-center py-2">
                <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" />
              </div>
            )}
            {!pagesLoading && connectedPages.length > 0 && (
              <>
                <SelectSeparator />
                {connectedPages.map((page) => (
                  <SelectItem
                    key={page.userPageTokenId}
                    value={page.userPageTokenId.toString()}
                    className="cursor-pointer"
                  >
                    {page.pageName}
                  </SelectItem>
                ))}
              </>
            )}
            {!pagesLoading && filters.brandId && connectedPages.length === 0 && (
              <div className="text-muted-foreground px-2 py-2 text-center text-xs">No connected pages</div>
            )}
          </SelectContent>
        </Select>

        {/* Transaction Type */}
        <Select
          value={filters.transactionType?.toString() ?? "all"}
          onValueChange={(val) =>
            updateFilter("transactionType", val === "all" ? undefined : (Number(val) as TransactionType))
          }
        >
          <SelectTrigger className="h-9 w-full cursor-pointer sm:w-[160px]" data-testid="filter-transaction-type">
            <SelectValue placeholder="Transaction type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="cursor-pointer">
              All types
            </SelectItem>
            <SelectSeparator />
            {Object.entries(TRANSACTION_TYPE_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value} className="cursor-pointer">
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Operation Group */}
        <Select
          value={filters.operationGroup?.toString() ?? "all"}
          onValueChange={(val) =>
            updateFilter("operationGroup", val === "all" ? undefined : (Number(val) as OperationGroup))
          }
        >
          <SelectTrigger className="h-9 w-full cursor-pointer sm:w-[220px]" data-testid="filter-operation-group">
            <SelectValue placeholder="Operation group" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="cursor-pointer">
              All Operations
            </SelectItem>
            <SelectSeparator />
            {OPERATION_GROUPS.map((group) => (
              <SelectGroup key={group.label}>
                <SelectLabel className="text-primary font-semibold">{group.label}</SelectLabel>
                {group.operations.map((op) => (
                  <SelectItem key={op} value={op.toString()} className="cursor-pointer">
                    {OPERATION_GROUP_LABELS[op]}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>

        {/* Start Date */}
        <FilterDatePicker
          value={filters.startDate}
          onChange={(val) => updateFilter("startDate", val)}
          placeholder="Start date"
          maxDate={filters.endDate ? parseBackendTimestamp(filters.endDate) : undefined}
        />

        {/* End Date */}
        <FilterDatePicker
          value={filters.endDate}
          onChange={(val) => updateFilter("endDate", val)}
          placeholder="End date"
          minDate={filters.startDate ? parseBackendTimestamp(filters.startDate) : undefined}
        />
      </div>
    </div>
  );
}
