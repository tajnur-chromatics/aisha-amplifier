"use client";

import { format, isAfter } from "date-fns";
import { AlertCircle } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { SmartPagination } from "@/components/common/smart-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LedgerFilter } from "@/features/aisha-ledger/components/ledger-filter";
import { LedgerTable, LedgerTableSkeleton } from "@/features/aisha-ledger/components/ledger-table";
import { SummaryCards } from "@/features/aisha-ledger/components/summary-cards";
import { UserSummaryModal } from "@/features/aisha-ledger/components/user-summary-modal";
import { useAishaLedger, useAishaLedgerSummary } from "@/features/aisha-ledger/hooks/use-aisha-ledger";
import type { AishaLedgerEntry, UserFilter } from "@/features/aisha-ledger/types";

const DEFAULT_PAGE_SIZE = 10;

export const AishaLedgerContainer = () => {
  const [selectedUser, setSelectedUser] = useState<UserFilter | null>(null);
  const [userNameInput, setUserNameInput] = useState("");
  const [userEmailInput, setUserEmailInput] = useState("");
  const [startDateInput, setStartDateInput] = useState<Date | undefined>();
  const [endDateInput, setEndDateInput] = useState<Date | undefined>();
  const [summaryUserId, setSummaryUserId] = useState<number | undefined>(undefined);
  const [summaryUserName, setSummaryUserName] = useState("");
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  const { data, pagination, hasActiveFilters, isLoading, error, handlePageChange, handleFilterChange, clearFilters } =
    useAishaLedger(DEFAULT_PAGE_SIZE);
  const { summary, isLoading: isSummaryLoading } = useAishaLedgerSummary(undefined);

  const handleApplyFilters = useCallback(() => {
    if (startDateInput && endDateInput && isAfter(startDateInput, endDateInput)) {
      toast.error("Start date cannot be after end date");
      return;
    }

    handleFilterChange({
      userId: selectedUser?.userId,
      userName: userNameInput || undefined,
      userEmail: userEmailInput || undefined,
      startDate: startDateInput ? format(startDateInput, "yyyy-MM-dd") : undefined,
      endDate: endDateInput ? format(endDateInput, "yyyy-MM-dd") : undefined,
    });
  }, [startDateInput, endDateInput, handleFilterChange, selectedUser, userNameInput, userEmailInput]);

  const handleClearFilters = useCallback(() => {
    setSelectedUser(null);
    setUserNameInput("");
    setUserEmailInput("");
    setStartDateInput(undefined);
    setEndDateInput(undefined);
    clearFilters();
  }, [clearFilters]);

  const handleViewSummary = useCallback((entry: AishaLedgerEntry) => {
    setSummaryUserId(entry.userId);
    setSummaryUserName(entry.userName);
    setShowSummaryModal(true);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Aisha Ledger</h1>
        <p className="text-muted-foreground mt-1">
          View and manage Aisha credit ledger entries across all users
          {pagination && (
            <span className="ml-2">
              - {pagination.totalItems} total entr{pagination.totalItems !== 1 ? "ies" : "y"}
            </span>
          )}
        </p>
      </div>

      {/* Summary Cards (global, unaffected by filters) */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Ledger Summary</h2>
        <SummaryCards summary={summary} isLoading={isSummaryLoading} />
      </div>

      <h2 className="text-lg font-semibold mb-2">Ledger Table</h2>
      {/* Filters */}
      <LedgerFilter
        selectedUser={selectedUser}
        onUserSelect={setSelectedUser}
        userNameInput={userNameInput}
        onUserNameChange={setUserNameInput}
        userEmailInput={userEmailInput}
        onUserEmailChange={setUserEmailInput}
        startDateInput={startDateInput}
        onStartDateChange={setStartDateInput}
        endDateInput={endDateInput}
        onEndDateChange={setEndDateInput}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Loading State (table only) */}
      {isLoading && <LedgerTableSkeleton />}

      {/* Error State */}
      {!isLoading && error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Failed to load Aisha Ledger entries. Please try again.</AlertDescription>
        </Alert>
      )}

      {/* Table */}
      {!isLoading && !error && data.length > 0 && (
        <>
          <LedgerTable entries={data} onViewSummary={handleViewSummary} />
          {pagination.totalPages > 1 && (
            <SmartPagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}

      {/* No Data State */}
      {!isLoading && !error && data.length === 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            No Aisha Ledger entries found{hasActiveFilters ? " matching your filters" : ""}.
          </AlertDescription>
        </Alert>
      )}
      {/* User Summary Modal — data outlives visibility to prevent flash on close */}
      <UserSummaryModal
        userId={summaryUserId}
        userName={summaryUserName}
        open={showSummaryModal}
        onOpenChange={setShowSummaryModal}
      />
    </div>
  );
};
