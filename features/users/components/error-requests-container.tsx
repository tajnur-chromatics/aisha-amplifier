"use client";

import { format } from "date-fns";
import { AlertCircle, Calendar, Filter, X } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { ErroredAdvancedContentRequestsTable } from "../components/errored-advanced-content-requests-table";
import { useErroredAdvancedContentRequests } from "../hooks/use-errored-advanced-content";

const DEFAULT_PAGE_SIZE = 10;

export const ErrorRequestsContainer = () => {
  // Filter form state (temporary, not used for fetching)
  const [userIdInput, setUserIdInput] = useState("");
  const [platformInput, setPlatformInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [startDateInput, setStartDateInput] = useState("");
  const [endDateInput, setEndDateInput] = useState("");

  // Active filter state (used for API fetching)
  const [currentPage, setCurrentPage] = useState(1);
  const [userId, setUserId] = useState("");
  const [platform, setPlatform] = useState("");
  const [email, setEmail] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { requests, pagination, isLoading, error } = useErroredAdvancedContentRequests({
    UserId: userId ? Number(userId) : undefined,
    Platform: platform || undefined,
    Email: email || undefined,
    StartDate: startDate || undefined,
    EndDate: endDate || undefined,
    PageNumber: currentPage,
    PageSize: DEFAULT_PAGE_SIZE,
  });

  const handleApplyFilters = () => {
    setCurrentPage(1);
    setUserId(userIdInput);
    setPlatform(platformInput);
    setEmail(emailInput);
    setStartDate(startDateInput);
    setEndDate(endDateInput);
  };

  const handleClearFilters = () => {
    setUserIdInput("");
    setPlatformInput("");
    setEmailInput("");
    setStartDateInput("");
    setEndDateInput("");
    setUserId("");
    setPlatform("");
    setEmail("");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  };

  const hasActiveFilters = userIdInput || platformInput || emailInput || startDateInput || endDateInput;

  // Derive pagination helpers
  const totalPages = pagination?.totalPages ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Error Requests</h1>
        <p className="text-muted-foreground mt-1">
          Monitor and manage failed advanced content generation requests
          {pagination && (
            <span className="ml-2">
              - {pagination.totalItems} total request{pagination.totalItems !== 1 ? "s" : ""}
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

          <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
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

            {/* Platform */}
            <div className="space-y-2">
              <Label>Platform</Label>
              <Select
                value={platformInput || "all"}
                onValueChange={(val) => setPlatformInput(val === "all" ? "" : val)}
              >
                <SelectTrigger className="w-full" data-testid="filter-platform">
                  <SelectValue placeholder="All Platforms" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Platforms</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="tiktok">TikTok</SelectItem>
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
            <div className="col-span-2 lg:col-span-5 flex items-end gap-2">
              <Button variant="secondary" onClick={handleApplyFilters} data-testid="apply-filters">
                Apply Filters
              </Button>
              {hasActiveFilters && (
                <Button onClick={handleClearFilters} variant="outline" data-testid="clear-filters">
                  <X className="h-4 w-4" />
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
                {platformInput && (
                  <span>
                    {(userIdInput || emailInput) && " - "}Platform: {platformInput}
                  </span>
                )}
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
          <AlertDescription>Failed to load error requests. Please try again.</AlertDescription>
        </Alert>
      )}

      {/* Table */}
      {!isLoading && !error && requests && requests.length > 0 && (
        <>
          <ErroredAdvancedContentRequestsTable requests={requests} />

          {/* Pagination */}
          {totalPages > 1 && (
            <SmartPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          )}
        </>
      )}

      {/* No Data State */}
      {!isLoading && !error && (!requests || requests.length === 0) && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>No error requests found matching your criteria.</AlertDescription>
        </Alert>
      )}
    </div>
  );
};
