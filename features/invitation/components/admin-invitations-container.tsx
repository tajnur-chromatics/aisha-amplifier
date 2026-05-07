"use client";

import { format } from "date-fns";
import { AlertCircle, Calendar, Mail } from "lucide-react";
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
import { SendInviteDialog } from "@/features/contact/components/send-invite-dialog";
import { cn } from "@/lib/utils";
import { useInvitations } from "../hooks/use-invitations";
import { UserInvitation } from "../types/invitation.types";
import { CancelInvitationDialog } from "./cancel-invitation-dialog";
import { DeleteInvitationDialog } from "./delete-invitation-dialog";
import { InvitationsTable } from "./invitations-table";
import { ResendInvitationDialog } from "./resend-invitation-dialog";

const DEFAULT_PAGE_SIZE = 10;

export const AdminInvitationsContainer = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Dialog states
  const [selectedInvitation, setSelectedInvitation] = useState<UserInvitation | null>(null);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [resendDialogOpen, setResendDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  // Fetch invitations with current filters
  const { invitations, pagination, isLoading, isError, refetch } = useInvitations({
    Status: status,
    Email: email,
    From: fromDate,
    To: toDate,
    PageNumber: currentPage,
    PageSize: DEFAULT_PAGE_SIZE,
  });

  // Handlers

  const handleSendInvite = () => {
    setInviteDialogOpen(true);
  };

  const handleCancel = (invitation: UserInvitation) => {
    setSelectedInvitation(invitation);
    setCancelDialogOpen(true);
  };

  const handleResend = (invitation: UserInvitation) => {
    setSelectedInvitation(invitation);
    setResendDialogOpen(true);
  };

  const handleDelete = (invitation: UserInvitation) => {
    setSelectedInvitation(invitation);
    setDeleteDialogOpen(true);
  };

  const handleApplyFilters = () => {
    // Reset to first page when applying filters
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setStatus("All");
    setEmail("");
    setFromDate("");
    setToDate("");
    setCurrentPage(1);
  };

  const hasActiveFilters = status !== "All" || email || fromDate || toDate;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invitations</h1>
          <p className="text-muted-foreground mt-2">Manage user invitations and track their status</p>
        </div>
        <Button type="button" variant="secondary" onClick={handleSendInvite}>
          Send Invitation
        </Button>
      </div>

      {/* Filters */}
      <div className="rounded-xl bg-card border text-card-foreground shadow-sm">
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Filters</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {/* Status Select */}
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger id="status" className="w-full rounded-full bg-white/55">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Accepted">Accepted</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Email Input */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Search by email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 rounded-full bg-white/55 dark:bg-white/5"
                />
              </div>
            </div>

            {/* From Date */}
            <div className="space-y-2">
              <Label htmlFor="from-date">From Date</Label>
              <Popover>
                <PopoverTrigger asChild className="bg-white/55">
                  <Button
                    id="from-date"
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !fromDate && "text-muted-foreground")}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {fromDate ? format(new Date(fromDate), "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={fromDate ? new Date(fromDate) : undefined}
                    onSelect={(date) => setFromDate(date ? format(date, "yyyy-MM-dd") : "")}
                    disabled={(date) => date > new Date() || (toDate ? date > new Date(toDate) : false)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* To Date */}
            <div className="space-y-2">
              <Label htmlFor="to-date">To Date</Label>
              <Popover>
                <PopoverTrigger asChild className="bg-white/55">
                  <Button
                    id="to-date"
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !toDate && "text-muted-foreground")}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {toDate ? format(new Date(toDate), "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={toDate ? new Date(toDate) : undefined}
                    onSelect={(date) => setToDate(date ? format(date, "yyyy-MM-dd") : "")}
                    disabled={(date) => date > new Date() || (fromDate ? date < new Date(fromDate) : false)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Action Buttons */}
            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-1">
              <Button variant="secondary" onClick={handleApplyFilters} className="flex-1 lg:flex-initial">
                Apply Filters
              </Button>
              {hasActiveFilters && (
                <Button onClick={handleClearFilters} variant="outline" className="flex-1 lg:flex-initial">
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm">
              <span className="font-medium">Active filters:</span>
              <div className="flex flex-wrap items-center gap-1 text-muted-foreground">
                {status !== "All" && (
                  <>
                    <span>Status: {status}</span>
                    {(email || fromDate || toDate) && <span>•</span>}
                  </>
                )}
                {email && (
                  <>
                    <span>Email: {email}</span>
                    {(fromDate || toDate) && <span>•</span>}
                  </>
                )}
                {fromDate && <span>From {format(new Date(fromDate), "PP")}</span>}
                {fromDate && toDate && <span>•</span>}
                {toDate && <span>To {format(new Date(toDate), "PP")}</span>}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-4">
          <Skeleton className="h-64 w-full bg-card" />
        </div>
      )}

      {/* Error State */}
      {isError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Failed to load invitations. Please try again.</AlertDescription>
        </Alert>
      )}

      {/* Table */}
      {!isLoading && !isError && invitations && (
        <>
          <InvitationsTable
            invitations={invitations}
            onCancel={handleCancel}
            onResend={handleResend}
            onDelete={handleDelete}
          />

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

      {/* Dialogs */}
      <CancelInvitationDialog
        invitation={selectedInvitation}
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
      />

      <DeleteInvitationDialog
        invitation={selectedInvitation}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
      />

      <ResendInvitationDialog
        invitation={selectedInvitation}
        open={resendDialogOpen}
        onOpenChange={setResendDialogOpen}
      />

      <SendInviteDialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen} onInvited={refetch} />
    </div>
  );
};
