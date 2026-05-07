"use client";

import { Check, ChevronsUpDown, Loader2, Search, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  getTicketCategoryLabel,
  getTicketPriorityLabel,
  getTicketStatusLabel,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  UserFilter,
} from "@/features/support-tickets/types";
import { cn } from "@/lib/utils";
import { api } from "@/services/api";

interface TicketFiltersProps {
  onFiltersChange: (filters: {
    UserId?: number;
    Title?: string;
    Priority?: TicketPriority;
    Status?: TicketStatus;
    Category?: TicketCategory;
  }) => void;
}

export function TicketFilters({ onFiltersChange }: TicketFiltersProps) {
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserFilter | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState<UserFilter[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [title, setTitle] = useState<string>("");
  const [priority, setPriority] = useState<TicketPriority | undefined>(undefined);
  const [status, setStatus] = useState<TicketStatus | undefined>(undefined);
  const [category, setCategory] = useState<TicketCategory | undefined>(undefined);

  const pageSize = 10;

  // Fetch users with debounce
  const fetchUsers = useCallback(async (query: string, page: number, append = false) => {
    setIsLoadingUsers(true);
    try {
      const queryParams = new URLSearchParams({
        PageNumber: page.toString(),
        PageSize: pageSize.toString(),
      });

      if (query.trim()) {
        queryParams.append("SearchTerm", query.trim());
      }

      const response = await api.get(`/AdminUser?${queryParams.toString()}`);

      const usersList = Array.isArray(response.data) ? response.data : [];

      const paginationHeader = response.headers?.pagination;
      let pagination = null;
      if (paginationHeader) {
        try {
          pagination = JSON.parse(paginationHeader);
        } catch {
          console.warn("Failed to parse pagination header");
        }
      }

      if (append) {
        setUsers((prev) => [...prev, ...usersList]);
      } else {
        setUsers(usersList);
      }

      setHasMore(page < (pagination?.totalPages || 1));
    } catch (error) {
      console.error("Failed to fetch users:", error);
      if (!append) {
        setUsers([]);
      }
      setHasMore(false);
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  // Debounced user search
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchUsers(searchQuery, 1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, fetchUsers]);

  // Load more users
  const handleLoadMore = () => {
    if (hasMore && !isLoadingUsers) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      fetchUsers(searchQuery, nextPage, true);
    }
  };

  const selectedUserName = useCallback(() => {
    if (!selectedUser) return "Select a user...";
    return `${selectedUser.name} (${selectedUser.email})`;
  }, [selectedUser]);

  // Apply filters
  const handleApplyFilters = () => {
    onFiltersChange({
      UserId: selectedUser?.userId,
      Title: title || undefined,
      Priority: priority,
      Status: status,
      Category: category,
    });
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSelectedUser(null);
    setTitle("");
    setPriority(undefined);
    setStatus(undefined);
    setCategory(undefined);
    onFiltersChange({});
  };

  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Filters</h3>
        <Button variant="ghost" size="sm" onClick={handleClearFilters}>
          Clear All
        </Button>
      </div>

      {/* First Row: User and Title */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* User Selector */}
        <div className="space-y-2">
          <Label>User</Label>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="w-full justify-between rounded-xl"
              >
                <span className="truncate">{selectedUserName()}</span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-[var(--radix-popover-trigger-width)] min-w-[280px] max-w-[400px] p-0"
              align="start"
            >
              <Command shouldFilter={false}>
                <div className="flex items-center border-b px-3">
                  <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                  <input
                    placeholder="Search users..."
                    className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="ml-2 shrink-0"
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4 opacity-50" />
                    </button>
                  )}
                </div>
                <CommandList>
                  {isLoadingUsers && users.length === 0 ? (
                    <div className="flex items-center justify-center py-6">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                      <span className="ml-2 text-sm text-muted-foreground">Loading users...</span>
                    </div>
                  ) : users.length === 0 ? (
                    <CommandEmpty>No users found.</CommandEmpty>
                  ) : (
                    <CommandGroup>
                      {users.map((user) => (
                        <CommandItem
                          key={user.userId}
                          value={`${user.name} ${user.email}`}
                          onSelect={() => {
                            setSelectedUser(user);
                            setOpen(false);
                            setSearchQuery("");
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              selectedUser?.userId === user.userId ? "opacity-100" : "opacity-0",
                            )}
                          />
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="font-medium truncate">{user.name}</span>
                            <span className="text-xs text-muted-foreground truncate">{user.email}</span>
                          </div>
                        </CommandItem>
                      ))}
                      {hasMore && users.length > 0 && (
                        <div key="load-more" className="px-2 py-3 text-center border-t">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleLoadMore}
                            disabled={isLoadingUsers}
                            className="w-full"
                          >
                            {isLoadingUsers ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Loading...
                              </>
                            ) : (
                              "Load more users"
                            )}
                          </Button>
                        </div>
                      )}
                    </CommandGroup>
                  )}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        {/* Title Filter */}
        <div className="space-y-2">
          <Label>Title</Label>
          <Input
            placeholder="Search by title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl"
          />
        </div>
      </div>

      {/* Second Row: Priority, Status, Category, and Apply Button */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Priority Filter */}
        <div className="space-y-2">
          <Label>Priority</Label>
          <Select
            value={priority?.toString() || "all"}
            onValueChange={(value) => setPriority(value === "all" ? undefined : (Number(value) as TicketPriority))}
          >
            <SelectTrigger className="w-full rounded-xl">
              <SelectValue placeholder="All priorities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              <SelectItem value={TicketPriority.Low.toString()}>
                {getTicketPriorityLabel(TicketPriority.Low)}
              </SelectItem>
              <SelectItem value={TicketPriority.Medium.toString()}>
                {getTicketPriorityLabel(TicketPriority.Medium)}
              </SelectItem>
              <SelectItem value={TicketPriority.High.toString()}>
                {getTicketPriorityLabel(TicketPriority.High)}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Status Filter */}
        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            value={status?.toString() || "all"}
            onValueChange={(value) => setStatus(value === "all" ? undefined : (Number(value) as TicketStatus))}
          >
            <SelectTrigger className="w-full rounded-xl">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value={TicketStatus.Open.toString()}>{getTicketStatusLabel(TicketStatus.Open)}</SelectItem>
              <SelectItem value={TicketStatus.InProgress.toString()}>
                {getTicketStatusLabel(TicketStatus.InProgress)}
              </SelectItem>
              <SelectItem value={TicketStatus.Resolved.toString()}>
                {getTicketStatusLabel(TicketStatus.Resolved)}
              </SelectItem>
              <SelectItem value={TicketStatus.Closed.toString()}>
                {getTicketStatusLabel(TicketStatus.Closed)}
              </SelectItem>
              <SelectItem value={TicketStatus.Reopened.toString()}>
                {getTicketStatusLabel(TicketStatus.Reopened)}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Category Filter */}
        <div className="space-y-2">
          <Label>Category</Label>
          <Select
            value={category?.toString() || "all"}
            onValueChange={(value) => setCategory(value === "all" ? undefined : (Number(value) as TicketCategory))}
          >
            <SelectTrigger className="w-full rounded-xl">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              <SelectItem value={TicketCategory.Bug.toString()}>
                {getTicketCategoryLabel(TicketCategory.Bug)}
              </SelectItem>
              <SelectItem value={TicketCategory.FeatureRequest.toString()}>
                {getTicketCategoryLabel(TicketCategory.FeatureRequest)}
              </SelectItem>
              <SelectItem value={TicketCategory.ProjectProcessingIssue.toString()}>
                {getTicketCategoryLabel(TicketCategory.ProjectProcessingIssue)}
              </SelectItem>
              <SelectItem value={TicketCategory.BillingIssue.toString()}>
                {getTicketCategoryLabel(TicketCategory.BillingIssue)}
              </SelectItem>
              <SelectItem value={TicketCategory.GeneralInquiry.toString()}>
                {getTicketCategoryLabel(TicketCategory.GeneralInquiry)}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Apply Filters Button */}
        <div className="flex items-end">
          <Button onClick={handleApplyFilters} className="w-full rounded-xl">
            Apply Filters
          </Button>
        </div>
      </div>
    </div>
  );
}
