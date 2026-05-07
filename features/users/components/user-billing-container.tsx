"use client";

import { Coins } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { toast } from "sonner";

import { CreditOverviewCards } from "@/features/billing/components/credit-overview-cards";
import { CreditUsageFiltersBar } from "@/features/billing/components/credit-usage-filters";
import { CreditUsageTable } from "@/features/billing/components/credit-usage-table";
import { useCreditUsage } from "@/features/billing/hooks/use-credit-usage";
import { UserTabSectionHeader } from "./user-tab-section-header";

interface UserBillingContainerProps {
  userId: number;
  embedded?: boolean;
}

export const UserBillingContainer = ({ userId, embedded = false }: UserBillingContainerProps) => {
  const isValidUserId = !Number.isNaN(userId);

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
  } = useCreditUsage(10, isValidUserId ? userId : undefined);

  useEffect(() => {
    if (error) {
      toast.error("Failed to load credit usage history. Please try again.");
    }
  }, [error]);

  if (!isValidUserId) return null;

  return (
    <section className="space-y-6 rounded-3xl border bg-card p-4 sm:p-5" data-testid="user-billing-container">
      {embedded ? (
        <UserTabSectionHeader
          icon={Coins}
          label="Billing"
          title="Credit balance and usage history"
          description="Use this tab when support needs to explain where credits went, whether balance changes were applied, or which events consumed credit."
        />
      ) : (
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Billing</h1>
          <p className="mt-1 text-sm text-muted-foreground">View credit balance and usage history for this user.</p>
        </div>
      )}

      {/* Credit overview */}
      <CreditOverviewCards userId={userId} />

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <CreditUsageFiltersBar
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
        <CreditUsageTable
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
    </section>
  );
};
