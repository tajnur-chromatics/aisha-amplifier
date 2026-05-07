"use client";

import { CreditCard } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCreditUsageSummary } from "@/features/billing/hooks/use-credit-usage-summary";

import { CreditOverviewCards } from "./credit-overview-cards";
import { CreditUsageSummaryFiltersBar } from "./credit-usage-summary-filters";
import { CreditUsageSummaryTable } from "./credit-usage-summary-table";

export function BillingContainer() {
  const {
    data,
    pagination,
    filters,
    hasActiveFilters,
    isLoading,
    isFetching,
    handlePageChange,
    handlePageSizeChange,
    handleFilterChange,
    clearFilters,
    error,
  } = useCreditUsageSummary();

  useEffect(() => {
    if (error) {
      toast.error("Failed to load credit usage history. Please try again.");
    }
  }, [error]);

  return (
    <div className="space-y-6" data-testid="billing-container">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-start justify-between gap-4"
      >
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Billing</h1>
          <p className="text-muted-foreground text-sm">
            Monitor your credit balance and track usage across all AI-powered features.
          </p>
        </div>
        <Link href="/billing/credit-packages" data-testid="buy-credits-link">
          <Button className="gap-2 shadow-sm" data-testid="buy-credits-btn">
            <CreditCard className="h-4 w-4" />
            Buy Credits
          </Button>
        </Link>
      </motion.div>

      {/* Credit overview */}
      <CreditOverviewCards />

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <CreditUsageSummaryFiltersBar
          filters={filters}
          hasActiveFilters={hasActiveFilters}
          onFilterChange={handleFilterChange}
          onClearFilters={clearFilters}
        />
      </motion.div>

      {/* Usage history table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        <CreditUsageSummaryTable
          data={data}
          pagination={pagination}
          isLoading={isLoading}
          isFetching={isFetching}
          hasActiveFilters={hasActiveFilters}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onClearFilters={clearFilters}
        />
      </motion.div>
    </div>
  );
}
