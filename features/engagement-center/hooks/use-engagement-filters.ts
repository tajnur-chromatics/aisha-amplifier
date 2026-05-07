"use client";

import { useState, useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  FilterState,
  SortOption,
  StatusFilter,
  CustomDateRange,
} from "@/features/engagement-center/types/aisha-comment-types";
import { VALID_STATUS_FILTERS } from "../utils/constants";
import { getInitialFilterState } from "../utils/filter-utils";

export function useEngagementFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Filter & Sort State
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [statusFilter, setStatusFilter] = useState<StatusFilter | null>(() => {
    const param = searchParams.get("status");
    return param && VALID_STATUS_FILTERS.has(param as StatusFilter)
      ? (param as StatusFilter)
      : "Unread";
  });
  const [filters, setFilters] = useState<FilterState>(getInitialFilterState());

  const handleResetFilters = useCallback(() => {
    setFilters(getInitialFilterState());
    setSearchQuery("");
    setStatusFilter("Unread");
  }, []);

  const handleStatusTabChange = useCallback(
    (status: StatusFilter | null) => {
      setStatusFilter(status);
      const params = new URLSearchParams(searchParams.toString());
      if (!status || status === "Unread") {
        params.delete("status");
      } else {
        params.set("status", status);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [searchParams, router, pathname]
  );

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleSortChange = useCallback((sort: SortOption) => {
    setSortBy(sort);
  }, []);

  const handleFiltersChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters);
  }, []);

  const handleCustomDateRangeChange = useCallback((range: CustomDateRange) => {
    setFilters((prev) => ({ ...prev, customDateRange: range }));
  }, []);

  return {
    searchQuery,
    sortBy,
    statusFilter,
    filters,
    handleResetFilters,
    handleStatusTabChange,
    handleSearchChange,
    handleSortChange,
    handleFiltersChange,
    handleCustomDateRangeChange,
  };
}
