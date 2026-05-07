"use client";

import { Check, ChevronsUpDown, Loader2, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useUserPageTokens, useUserSocialTokens } from "@/features/users/hooks/use-user-tokens";
import { cn } from "@/lib/utils";
import { api } from "@/services/api";
import { UserPageTokensTable } from "./user-page-tokens-table";
import { UserSocialTokensTable } from "./user-social-tokens-table";

interface User {
  userId: number;
  name: string;
  email: string;
}

export const UserTokensContainer = () => {
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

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

      // API returns users array directly in response.data
      const usersList = Array.isArray(response.data) ? response.data : [];

      // Extract pagination from response headers (same pattern as use-users.ts)
      const paginationHeader = response.headers?.pagination;
      let pagination = null;
      if (paginationHeader) {
        try {
          pagination = JSON.parse(paginationHeader);
        } catch {
          console.error("Failed to parse pagination header");
        }
      }

      // Append or replace users based on the append flag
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

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchUsers(searchQuery, 1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, fetchUsers]);

  // Append users when loading more pages
  const handleLoadMore = () => {
    if (hasMore && !isLoadingUsers) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      fetchUsers(searchQuery, nextPage, true);
    }
  };

  const selectedUserName = useMemo(() => {
    if (!selectedUser) return "Select a user...";
    return `${selectedUser.name} (${selectedUser.email})`;
  }, [selectedUser]);

  // Fetch tokens when user is selected
  const {
    pageTokens,
    isLoading: pageLoading,
    refetch: refetchPageTokens,
  } = useUserPageTokens(selectedUser ? { userId: selectedUser.userId } : { userId: 0 });

  const { socialTokens, isLoading: socialLoading } = useUserSocialTokens(
    selectedUser ? { userId: selectedUser.userId } : { userId: 0 },
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div key="header">
        <h1 className="text-3xl font-bold tracking-tight">User Tokens</h1>
        <p className="text-muted-foreground mt-1">Manage user social tokens and page tokens</p>
      </div>

      {/* User Selection */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-full sm:max-w-md">
          <label className="text-sm font-medium mb-2 block">Select User</label>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between">
                <span className="truncate">{selectedUserName}</span>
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
                    <button onClick={() => setSearchQuery("")} className="ml-2 shrink-0">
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

        {selectedUser && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedUser(null);
              setSearchQuery("");
            }}
            className="w-full sm:w-auto mt-2 sm:mt-6"
          >
            Clear Selection
          </Button>
        )}
      </div>

      {/* Tables */}
      {selectedUser && (
        <div className="space-y-6">
          {/* Social Tokens Table */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Social Tokens</h2>
            <UserSocialTokensTable tokens={socialTokens || []} isLoading={socialLoading} />
          </div>

          {/* Page Tokens Table */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Page Tokens</h2>
            <UserPageTokensTable tokens={pageTokens || []} isLoading={pageLoading} refetch={refetchPageTokens} />
          </div>
        </div>
      )}

      {/* Empty State */}
      {!selectedUser && (
        <div className="p-12 border rounded-lg border-dashed text-center">
          <p className="text-muted-foreground">Select a user to view their tokens</p>
        </div>
      )}
    </div>
  );
};
