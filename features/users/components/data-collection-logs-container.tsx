"use client";

import { format } from "date-fns";
import { AlertCircle, Calendar, Filter, ScrollText } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useDataCollectionLogs } from "../hooks/use-data-collection-logs";
import { DataCollectionStatus, DataCollectionStatusLabel } from "../types/data-collection-logs.types";
import { DataCollectionLogsTable } from "./data-collection-logs-table";
import { UserTabSectionHeader } from "./user-tab-section-header";

const DEFAULT_PAGE_SIZE = 10;

interface DataCollectionLogsContainerProps {
  userId: number;
  userName?: string;
  embedded?: boolean;
}

export const DataCollectionLogsContainer = ({
  userId,
  userName: providedUserName,
  embedded = false,
}: DataCollectionLogsContainerProps) => {
  const searchParams = useSearchParams();
  const userName = providedUserName ?? searchParams.get("name") ?? "";

  // Filter state
  const [currentPage, setCurrentPage] = useState(1);
  const [platform, setPlatform] = useState("");
  const [processName, setProcessName] = useState("");
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isAdminTriggered, setIsAdminTriggered] = useState("");
  const [correlationId, setCorrelationId] = useState("");

  // Expand state
  const [expandedRowId, setExpandedRowId] = useState<number | null>(null);

  const { logs, pagination, isLoading, isError, refetch } = useDataCollectionLogs({
    UserId: userId,
    Platform: platform || undefined,
    ProcessName: processName || undefined,
    Status: status || undefined,
    StartDate: startDate || undefined,
    EndDate: endDate || undefined,
    IsAdminTriggered: isAdminTriggered || undefined,
    CorrelationId: correlationId || undefined,
    PageNumber: currentPage,
    PageSize: DEFAULT_PAGE_SIZE,
  });

  const handleToggleExpand = (id: number) => {
    setExpandedRowId((prev) => (prev === id ? null : id));
  };

  const handleApplyFilters = () => {
    setCurrentPage(1);
    setExpandedRowId(null);
  };

  const handleClearFilters = () => {
    setPlatform("");
    setProcessName("");
    setStatus("");
    setStartDate("");
    setEndDate("");
    setIsAdminTriggered("");
    setCorrelationId("");
    setCurrentPage(1);
    setExpandedRowId(null);
  };

  const hasActiveFilters =
    platform || processName || status || startDate || endDate || isAdminTriggered || correlationId;

  // Derive pagination helpers
  const totalPages = pagination?.totalPages ?? 0;
  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <section className="space-y-6 rounded-3xl border bg-card p-4 sm:p-5">
      {/* Header */}
      {embedded ? (
        <UserTabSectionHeader
          icon={ScrollText}
          label="Data collection logs"
          title="Processing history and backend evidence"
          description="This is the audit trail for brand analysis, persona generation, top-ups, scheduler work, and other background processes affecting the user."
          extra={
            pagination ? (
              <span className="rounded-full border bg-background/40 px-3 py-1 text-sm font-medium">
                {pagination.totalItems} log{pagination.totalItems === 1 ? "" : "s"}
              </span>
            ) : null
          }
        />
      ) : (
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Data Collection Logs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {userName || `User ID: ${userId}`}
            {pagination && (
              <span className="ml-2">
                - {pagination.totalItems} total log
                {pagination.totalItems !== 1 ? "s" : ""}
              </span>
            )}
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Filters</h2>
          </div>

          <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
            {/* Platform */}
            <div className="space-y-2">
              <Label>Platform</Label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger className="w-full" data-testid="filter-platform">
                  <SelectValue placeholder="All Platforms" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="tiktok">TikTok</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-full" data-testid="filter-status">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(DataCollectionStatusLabel).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Process Name */}
            <div className="space-y-2">
              <Label>Process Name</Label>
              <Input
                placeholder="e.g. UpsertPagePreference"
                value={processName}
                onChange={(e) => setProcessName(e.target.value)}
                data-testid="filter-process-name"
              />
            </div>

            {/* Admin Triggered */}
            <div className="space-y-2">
              <Label>Admin Triggered</Label>
              <Select value={isAdminTriggered} onValueChange={setIsAdminTriggered}>
                <SelectTrigger className="w-full" data-testid="filter-admin-triggered">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Yes</SelectItem>
                  <SelectItem value="false">No</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Correlation ID */}
            <div className="space-y-2">
              <Label>Correlation ID</Label>
              <Input
                placeholder="Search by correlation ID"
                value={correlationId}
                onChange={(e) => setCorrelationId(e.target.value)}
                data-testid="filter-correlation-id"
              />
            </div>

            {/* Start Date */}
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !startDate && "text-muted-foreground")}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {startDate ? format(new Date(startDate), "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={startDate ? new Date(startDate) : undefined}
                    onSelect={(date) => setStartDate(date ? format(date, "yyyy-MM-dd") : "")}
                    disabled={(date) => date > new Date() || (endDate ? date > new Date(endDate) : false)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* End Date */}
            <div className="space-y-2">
              <Label>End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !endDate && "text-muted-foreground")}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {endDate ? format(new Date(endDate), "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={endDate ? new Date(endDate) : undefined}
                    onSelect={(date) => setEndDate(date ? format(date, "yyyy-MM-dd") : "")}
                    disabled={(date) => date > new Date() || (startDate ? date < new Date(startDate) : false)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Action Buttons */}
            <div className="col-span-2 lg:col-span-3 flex items-end gap-2">
              <Button variant="secondary" onClick={handleApplyFilters} data-testid="apply-filters">
                Apply Filters
              </Button>
              {hasActiveFilters && (
                <Button onClick={handleClearFilters} variant="outline" data-testid="clear-filters">
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm">
              <span className="font-medium">Active filters:</span>
              <span className="text-muted-foreground flex flex-wrap gap-1">
                {platform && <span>Platform: {platform}</span>}
                {status && (
                  <span>
                    {platform && " - "}Status:{" "}
                    {DataCollectionStatusLabel[Number(status) as DataCollectionStatus] ?? status}
                  </span>
                )}
                {processName && <span> - Process: {processName}</span>}
                {isAdminTriggered && <span> - Admin: {isAdminTriggered === "true" ? "Yes" : "No"}</span>}
                {startDate && <span> - From {format(new Date(startDate), "PP")}</span>}
                {endDate && <span> - To {format(new Date(endDate), "PP")}</span>}
                {correlationId && <span> - Correlation: {correlationId}</span>}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-4">
          <Skeleton className="h-64 w-full" />
        </div>
      )}

      {/* Error State */}
      {isError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Failed to load data collection logs. Please try again.</AlertDescription>
        </Alert>
      )}

      {/* Table */}
      {!isLoading && !isError && logs && (
        <>
          <DataCollectionLogsTable
            logs={logs}
            expandedRowId={expandedRowId}
            onToggleExpand={handleToggleExpand}
            onReanalyzeSuccess={refetch}
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center">
              <Pagination>
                <PaginationContent>
                  {hasPrevious && (
                    <PaginationItem>
                      <PaginationPrevious onClick={() => setCurrentPage((prev) => prev - 1)} />
                    </PaginationItem>
                  )}

                  {Array.from({ length: totalPages }, (_, i) => (
                    <PaginationItem key={i + 1}>
                      <PaginationLink isActive={currentPage === i + 1} onClick={() => setCurrentPage(i + 1)}>
                        {i + 1}
                      </PaginationLink>
                    </PaginationItem>
                  ))}

                  {hasNext && (
                    <PaginationItem>
                      <PaginationNext onClick={() => setCurrentPage((prev) => prev + 1)} />
                    </PaginationItem>
                  )}
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </>
      )}
    </section>
  );
};
