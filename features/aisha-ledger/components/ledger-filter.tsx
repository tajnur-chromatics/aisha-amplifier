"use client";

import { format } from "date-fns";
import { Calendar, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { UserSelector } from "@/features/aisha-ledger/components/user-selector";
import type { UserFilter } from "@/features/aisha-ledger/types";
import { cn } from "@/lib/utils";

interface LedgerFilterProps {
  selectedUser: UserFilter | null;
  onUserSelect: (user: UserFilter) => void;
  userNameInput: string;
  onUserNameChange: (value: string) => void;
  userEmailInput: string;
  onUserEmailChange: (value: string) => void;
  startDateInput: Date | undefined;
  onStartDateChange: (date: Date | undefined) => void;
  endDateInput: Date | undefined;
  onEndDateChange: (date: Date | undefined) => void;
  onApply: () => void;
  onClear: () => void;
  hasActiveFilters: boolean;
}

export const LedgerFilter = ({
  selectedUser,
  onUserSelect,
  userNameInput,
  onUserNameChange,
  userEmailInput,
  onUserEmailChange,
  startDateInput,
  onStartDateChange,
  endDateInput,
  onEndDateChange,
  onApply,
  onClear,
  hasActiveFilters,
}: LedgerFilterProps) => (
  <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Filter className="h-5 w-5" />
        <h2 className="text-lg font-semibold">Filters</h2>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <UserSelector selectedUser={selectedUser} onSelect={onUserSelect} />

        <div className="space-y-2">
          <Label htmlFor="filter-user-name">User Name</Label>
          <Input
            id="filter-user-name"
            placeholder="Filter by name"
            value={userNameInput}
            onChange={(e) => onUserNameChange(e.target.value)}
            data-testid="filter-user-name"
            className="rounded-full bg-background border-0 dark:border-1 shadow-sm"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="filter-user-email">User Email</Label>
          <Input
            id="filter-user-email"
            placeholder="Filter by email"
            value={userEmailInput}
            onChange={(e) => onUserEmailChange(e.target.value)}
            data-testid="filter-user-email"
            type="email"
            className="rounded-full bg-background border-0 dark:border-1 shadow-sm"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="filter-start-date">Start Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn("w-full justify-start text-left font-normal", !startDateInput && "text-muted-foreground")}
                data-testid="filter-start-date"
              >
                <Calendar className="mr-2 h-4 w-4" />
                {startDateInput ? format(startDateInput, "PP") : "Pick start date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={startDateInput}
                onSelect={onStartDateChange}
                disabled={{ after: new Date() }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <Label htmlFor="filter-end-date">End Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn("w-full justify-start text-left font-normal", !endDateInput && "text-muted-foreground")}
                data-testid="filter-end-date"
              >
                <Calendar className="mr-2 h-4 w-4" />
                {endDateInput ? format(endDateInput, "PP") : "Pick end date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={endDateInput}
                onSelect={onEndDateChange}
                disabled={{ after: new Date() }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button onClick={onApply} data-testid="apply-filters-button">
          Apply Filters
        </Button>
        {hasActiveFilters && (
          <Button variant="outline" onClick={onClear} data-testid="clear-filters-button">
            <X className="mr-1 h-4 w-4" />
            Clear
          </Button>
        )}
      </div>
    </div>
  </div>
);
