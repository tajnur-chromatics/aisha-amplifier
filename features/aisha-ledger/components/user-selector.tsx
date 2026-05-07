"use client";

import { ChevronsUpDown, Loader2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { UserFilter } from "@/features/aisha-ledger/types";
import { getAdminUsers } from "@/features/users/services/admin-users.service";

interface UserSelectorProps {
  selectedUser: UserFilter | null;
  onSelect: (user: UserFilter) => void;
}

export const UserSelector = ({ selectedUser, onSelect }: UserSelectorProps) => {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState<UserFilter[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  const fetchUsers = useCallback(async () => {
    setIsLoadingUsers(true);
    try {
      const usersList = await getAdminUsers();
      setUsers(usersList);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      setUsers([]);
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    if (open && users.length === 0) {
      fetchUsers();
    }
  }, [open, fetchUsers, users.length]);

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const q = searchQuery.toLowerCase().trim();
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || String(u.userId).includes(q),
    );
  }, [users, searchQuery]);

  return (
    <div className="space-y-2">
      <Label>User</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
            data-testid="filter-user-selector"
          >
            <span className="truncate">
              {selectedUser ? `${selectedUser.name} (${selectedUser.email})` : "Select a user..."}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[var(--radix-popover-trigger-width)] min-w-[280px] max-w-[400px] p-0"
          align="start"
        >
          <Command shouldFilter={false}>
            <CommandInput placeholder="Search users..." value={searchQuery} onValueChange={setSearchQuery} />
            <CommandList>
              {isLoadingUsers && (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  <span className="ml-2 text-sm text-muted-foreground">Loading...</span>
                </div>
              )}
              {!isLoadingUsers && filteredUsers.length === 0 && <CommandEmpty>No users found.</CommandEmpty>}
              {filteredUsers.length > 0 && (
                <CommandGroup>
                  {filteredUsers.map((user) => (
                    <CommandItem
                      key={user.userId}
                      value={`${user.userId} ${user.name} ${user.email}`}
                      onSelect={() => {
                        onSelect(user);
                        setOpen(false);
                        setSearchQuery("");
                      }}
                    >
                      <span className="mr-3 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-mono font-semibold text-muted-foreground">
                        {user.userId}
                      </span>
                      <div className="flex flex-col min-w-0 flex-1">
                        <span className="font-medium truncate">{user.name}</span>
                        <span className="text-xs text-muted-foreground truncate">{user.email}</span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};
