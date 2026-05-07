"use client";

import { format } from "date-fns";
import { AlertCircle, Calendar, Filter } from "lucide-react";
import { useState } from "react";
import { SmartPagination } from "@/components/common/smart-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { BRAND } from "@/constants/brand";
import { cn } from "@/lib/utils";
import { AishaAIContentsTable } from "../components/aisha-ai-contents-table";
import { useAishaAIContents } from "../hooks/use-aisha-ai-contents";
import {
  AishaContentType,
  AishaContentTypeLabel,
  AishaSchedulerStatus,
  AishaSchedulerStatusLabel,
  TriggeredFrom,
  TriggeredFromLabel,
} from "../types/aisha-ai-contents.types";

const DEFAULT_PAGE_SIZE = 10;

export const AishaContentsContainer = () => {
  // Filter form state (temporary, not used for fetching)
  const [userIdInput, setUserIdInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [contentTypeInput, setContentTypeInput] = useState("");
  const [triggeredFromInput, setTriggeredFromInput] = useState("");
  const [schedulerStatusInput, setSchedulerStatusInput] = useState("");
  const [brandModeInput, setBrandModeInput] = useState("");
  const [startDateInput, setStartDateInput] = useState("");
  const [endDateInput, setEndDateInput] = useState("");

  // Active filter state (used for API fetching)
  const [currentPage, setCurrentPage] = useState(1);
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [contentType, setContentType] = useState("");
  const [triggeredFrom, setTriggeredFrom] = useState("");
  const [schedulerStatus, setSchedulerStatus] = useState("");
  const [brandMode, setBrandMode] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Expand state
  const [expandedRowId, setExpandedRowId] = useState<number | null>(null);

  const { contents, pagination, isLoading, error } = useAishaAIContents({
    UserId: userId ? Number(userId) : undefined,
    Email: email || undefined,
    ContentType: contentType ? Number(contentType) : undefined,
    TriggeredFrom: triggeredFrom ? Number(triggeredFrom) : undefined,
    SchedulerStatus: schedulerStatus ? Number(schedulerStatus) : undefined,
    BrandMode: brandMode ? brandMode === "true" : undefined,
    StartDate: startDate || undefined,
    EndDate: endDate || undefined,
    PageNumber: currentPage,
    PageSize: DEFAULT_PAGE_SIZE,
  });

  const handleApplyFilters = () => {
    setCurrentPage(1);
    setExpandedRowId(null);
    setUserId(userIdInput);
    setEmail(emailInput);
    setContentType(contentTypeInput);
    setTriggeredFrom(triggeredFromInput);
    setSchedulerStatus(schedulerStatusInput);
    setBrandMode(brandModeInput);
    setStartDate(startDateInput);
    setEndDate(endDateInput);
  };

  const handleClearFilters = () => {
    setUserIdInput("");
    setEmailInput("");
    setContentTypeInput("");
    setTriggeredFromInput("");
    setSchedulerStatusInput("");
    setBrandModeInput("");
    setStartDateInput("");
    setEndDateInput("");
    setUserId("");
    setEmail("");
    setContentType("");
    setTriggeredFrom("");
    setSchedulerStatus("");
    setBrandMode("");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
    setExpandedRowId(null);
  };

  const handleToggleExpand = (id: number) => {
    setExpandedRowId((prev) => (prev === id ? null : id));
  };

  const hasActiveFilters =
    userIdInput ||
    emailInput ||
    contentTypeInput ||
    triggeredFromInput ||
    schedulerStatusInput ||
    brandModeInput ||
    startDateInput ||
    endDateInput;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{BRAND.aiName} Contents</h1>
        <p className="text-muted-foreground mt-1">
          Monitor and manage AI-generated content across all users
          {pagination && (
            <span className="ml-2">
              - {pagination.totalItems} total content{pagination.totalItems !== 1 ? "s" : ""}
            </span>
          )}
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Filters</h2>
          </div>

          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            {/* User ID */}
            <div className="space-y-2">
              <Label>User ID</Label>
              <Input
                placeholder="Search by user ID"
                value={userIdInput}
                onChange={(e) => setUserIdInput(e.target.value)}
                data-testid="filter-user-id"
                type="number"
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                placeholder="Search by email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                data-testid="filter-email"
              />
            </div>

            {/* Content Type */}
            <div className="space-y-2">
              <Label>Content Type</Label>
              <Select value={contentTypeInput} onValueChange={setContentTypeInput}>
                <SelectTrigger className="w-full" data-testid="filter-content-type">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(AishaContentTypeLabel).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Triggered From */}
            <div className="space-y-2">
              <Label>Triggered From</Label>
              <Select value={triggeredFromInput} onValueChange={setTriggeredFromInput}>
                <SelectTrigger className="w-full" data-testid="filter-triggered-from">
                  <SelectValue placeholder="All Sources" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TriggeredFromLabel).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Scheduler Status */}
            <div className="space-y-2">
              <Label>Scheduler Status</Label>
              <Select value={schedulerStatusInput} onValueChange={setSchedulerStatusInput}>
                <SelectTrigger className="w-full" data-testid="filter-scheduler-status">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(AishaSchedulerStatusLabel).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Brand Mode */}
            <div className="space-y-2">
              <Label>Brand Mode</Label>
              <Select value={brandModeInput} onValueChange={setBrandModeInput}>
                <SelectTrigger className="w-full" data-testid="filter-brand-mode">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Yes</SelectItem>
                  <SelectItem value="false">No</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Start Date */}
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !startDateInput && "text-muted-foreground",
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {startDateInput ? format(new Date(startDateInput), "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={startDateInput ? new Date(startDateInput) : undefined}
                    onSelect={(date) => setStartDateInput(date ? format(date, "yyyy-MM-dd") : "")}
                    disabled={(date) => date > new Date() || (endDateInput ? date > new Date(endDateInput) : false)}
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
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !endDateInput && "text-muted-foreground",
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {endDateInput ? format(new Date(endDateInput), "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={endDateInput ? new Date(endDateInput) : undefined}
                    onSelect={(date) => setEndDateInput(date ? format(date, "yyyy-MM-dd") : "")}
                    disabled={(date) => date > new Date() || (startDateInput ? date < new Date(startDateInput) : false)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Action Buttons */}
            <div className="col-span-2 lg:col-span-4 flex items-end gap-2">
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
                {userIdInput && <span>User ID: {userIdInput}</span>}
                {emailInput && (
                  <span>
                    {userIdInput && " - "}Email: {emailInput}
                  </span>
                )}
                {contentTypeInput && (
                  <span>
                    {(userIdInput || emailInput) && " - "}Content:{" "}
                    {AishaContentTypeLabel[Number(contentTypeInput) as AishaContentType]}
                  </span>
                )}
                {triggeredFromInput && (
                  <span>
                    {(userIdInput || emailInput || contentTypeInput) && " - "}Source:{" "}
                    {TriggeredFromLabel[Number(triggeredFromInput) as TriggeredFrom]}
                  </span>
                )}
                {schedulerStatusInput && (
                  <span>
                    {" "}
                    - Status: {AishaSchedulerStatusLabel[Number(schedulerStatusInput) as AishaSchedulerStatus]}
                  </span>
                )}
                {brandModeInput && <span> - Brand Mode: {brandModeInput === "true" ? "Yes" : "No"}</span>}
                {startDateInput && <span> - From {format(new Date(startDateInput), "PP")}</span>}
                {endDateInput && <span> - To {format(new Date(endDateInput), "PP")}</span>}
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
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Failed to load {BRAND.aiName} contents. Please try again.</AlertDescription>
        </Alert>
      )}

      {/* Table */}
      {!isLoading && !error && contents && contents.length > 0 && (
        <>
          <AishaAIContentsTable contents={contents} expandedRowId={expandedRowId} onToggleExpand={handleToggleExpand} />

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <SmartPagination
              currentPage={currentPage}
              totalPages={pagination.totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      )}

      {/* No Data State */}
      {!isLoading && !error && (!contents || contents.length === 0) && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>No {BRAND.aiName} contents found matching your criteria.</AlertDescription>
        </Alert>
      )}
    </div>
  );
};
