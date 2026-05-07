"use client";

import { format } from "date-fns";
import { AlertCircle, Calendar, CheckCircle, Clock, Inbox, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { SmartPagination } from "@/components/common/smart-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useSupportSummary } from "@/features/admin-dashboard-new/hooks/use-admin-new-endpoints";
import { cn } from "@/lib/utils";
import { useContacts } from "../hooks/use-contacts";
import { ContactMessage } from "../types/admin-contact.types";
import { ContactDetailsDialog } from "./contact-details-dialog";
import { ContactsTable } from "./contacts-table";
import { DeleteContactDialog } from "./delete-contact-dialog";
import { ReplyContactDialog } from "./reply-contact-dialog";
import { SendInviteDialog } from "./send-invite-dialog";

const DEFAULT_PAGE_SIZE = 10;

type ReplyStatus = "all" | "pending" | "replied";

export const AdminContactsContainer = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [email, setEmail] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [replyStatus, setReplyStatus] = useState<ReplyStatus>("all");

  // Dialog states
  const [selectedContact, setSelectedContact] = useState<ContactMessage | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [replyDialogOpen, setReplyDialogOpen] = useState(false);

  // Build query params
  const queryParams = {
    Email: email || undefined,
    HasReply: replyStatus === "all" ? undefined : replyStatus === "replied" ? true : false,
    From: fromDate || undefined,
    To: toDate || undefined,
    PageNumber: currentPage,
    PageSize: DEFAULT_PAGE_SIZE,
  };

  // Fetch contacts with current filters
  const { contacts, pagination, isLoading, isError, isFetching } = useContacts(queryParams);

  // Fetch support summary
  const { data: supportSummary, isLoading: isSupportSummaryLoading } = useSupportSummary();

  // Handlers
  const handleViewDetails = (contact: ContactMessage) => {
    setSelectedContact(contact);
    setDetailsDialogOpen(true);
  };

  const handleSendInvite = (contact: ContactMessage) => {
    setSelectedContact(contact);
    setInviteDialogOpen(true);
  };

  const handleReply = (contact: ContactMessage) => {
    setSelectedContact(contact);
    setReplyDialogOpen(true);
  };

  const handleDelete = (contact: ContactMessage) => {
    setSelectedContact(contact);
    setDeleteDialogOpen(true);
  };

  const handleClearFilters = () => {
    setEmail("");
    setFromDate("");
    setToDate("");
    setReplyStatus("all");
    setCurrentPage(1);
  };

  const hasActiveFilters = email || fromDate || toDate || replyStatus !== "all";

  // Helper to format response time
  const formatResponseTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)}h`;
    return `${Math.round(seconds / 86400)}d`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Contact Support</h1>
        <p className="text-muted-foreground mt-2">Manage and respond to support requests</p>
      </div>

      {/* Support Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* Open Tickets */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                <Inbox className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Open Tickets</p>
                {isSupportSummaryLoading ? (
                  <Skeleton className="h-7 w-16 mt-1" />
                ) : (
                  <p className="text-2xl font-bold">
                    {(supportSummary?.openTickets ?? 0) + (supportSummary?.inProgressTickets ?? 0)}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resolved Tickets */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/30">
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Resolved</p>
                {isSupportSummaryLoading ? (
                  <Skeleton className="h-7 w-16 mt-1" />
                ) : (
                  <p className="text-2xl font-bold">{supportSummary?.resolvedTickets ?? 0}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Average Response Time */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
                <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Response Time</p>
                {isSupportSummaryLoading ? (
                  <Skeleton className="h-7 w-16 mt-1" />
                ) : (
                  <p className="text-2xl font-bold">
                    {formatResponseTime(supportSummary?.averageResponseSeconds ?? 0)}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <div className="p-6 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-base font-semibold">Filters</h2>
            </div>
            <AnimatePresence>
              {isFetching && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex h-2 w-2 rounded-full bg-primary animate-pulse"
                />
              )}
            </AnimatePresence>
          </div>

          {/* Inputs */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Email Search */}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Search by email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-background shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)] h-9 text-sm"
              />
            </div>

            {/* Status Filter */}
            <div className="space-y-1.5">
              <Label htmlFor="status" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Status
              </Label>
              <Select
                value={replyStatus}
                onValueChange={(value) => {
                  setReplyStatus(value as ReplyStatus);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  id="status"
                  className="w-full h-9 text-sm rounded-md bg-background shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)]"
                >
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="replied">Replied</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* From Date */}
            <div className="space-y-1.5">
              <Label htmlFor="from-date" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                From Date
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="from-date"
                    variant="outline"
                    className={cn(
                      "w-full h-9 rounded-md bg-background justify-start text-left text-sm font-normal shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)]",
                      !fromDate && "text-muted-foreground",
                    )}
                  >
                    <Calendar className="mr-2 h-3.5 w-3.5" />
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
            <div className="space-y-1.5">
              <Label htmlFor="to-date" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                To Date
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="to-date"
                    variant="outline"
                    className={cn(
                      "w-full h-9 rounded-md bg-background justify-start text-left text-sm font-normal shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)]",
                      !toDate && "text-muted-foreground",
                    )}
                  >
                    <Calendar className="mr-2 h-3.5 w-3.5" />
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
          </div>

          {/* Active Filters Row */}
          <AnimatePresence initial={false}>
            {hasActiveFilters && (
              <motion.div
                key="active-filters"
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: "auto", marginTop: 8 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.22, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <Separator className="mb-4" />
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-medium text-muted-foreground mr-1">Active:</span>
                    <AnimatePresence>
                      {email && (
                        <motion.span
                          key="chip-email"
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.85 }}
                          transition={{ duration: 0.15 }}
                          className="inline-flex items-center rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground shadow-sm"
                        >
                          Email: {email}
                        </motion.span>
                      )}
                      {replyStatus !== "all" && (
                        <motion.span
                          key="chip-status"
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.85 }}
                          transition={{ duration: 0.15 }}
                          className="inline-flex items-center rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground shadow-sm"
                        >
                          Status: {replyStatus === "replied" ? "Replied" : "Pending"}
                        </motion.span>
                      )}
                      {fromDate && (
                        <motion.span
                          key="chip-from"
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.85 }}
                          transition={{ duration: 0.15 }}
                          className="inline-flex items-center rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground shadow-sm"
                        >
                          From: {format(new Date(fromDate), "PP")}
                        </motion.span>
                      )}
                      {toDate && (
                        <motion.span
                          key="chip-to"
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.85 }}
                          transition={{ duration: 0.15 }}
                          className="inline-flex items-center rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground shadow-sm"
                        >
                          To: {format(new Date(toDate), "PP")}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <Button
                    onClick={handleClearFilters}
                    variant="ghost"
                    size="sm"
                    className="shrink-0 h-7 gap-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                  >
                    <X className="h-3 w-3" />
                    Clear
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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
          <AlertDescription>Failed to load contacts. Please try again.</AlertDescription>
        </Alert>
      )}

      {/* Table */}
      {!isLoading && !isError && contacts && (
        <>
          <ContactsTable
            contacts={contacts}
            onViewDetails={handleViewDetails}
            onSendInvite={handleSendInvite}
            onReply={handleReply}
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
      <ContactDetailsDialog contact={selectedContact} open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen} />

      <SendInviteDialog contact={selectedContact} open={inviteDialogOpen} onOpenChange={setInviteDialogOpen} />

      <ReplyContactDialog contact={selectedContact} open={replyDialogOpen} onOpenChange={setReplyDialogOpen} />

      <DeleteContactDialog contact={selectedContact} open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} />
    </div>
  );
};
