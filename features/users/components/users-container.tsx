"use client";
import { AlertCircle, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import MultiSelectTagInput from "@/components/common/multi-select-tag-input";
import { SmartPagination } from "@/components/common/smart-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUsers } from "@/features/users/hooks/use-users";
import SetOnboardingStepDialog from "./set-onboarding-step-dialog";
import UnlockUserDialog from "./unlock-user-dialog";
import UsersTable from "./users-table";
import UsersTableSkeleton from "./users-table-skeleton";

const DEFAULT_PAGE_SIZE = 10;

export const UsersContainer = () => {
  const [currentPage, setCurrentPage] = useState(1);

  // Unlock dialog state
  const [unlockDialog, setUnlockDialog] = useState<{
    open: boolean;
    userId: number | null;
    userName: string;
    userLockoutEnd: string | null;
  }>({
    open: false,
    userId: null,
    userName: "",
    userLockoutEnd: null,
  });

  // Onboarding step dialog state
  const [onboardingDialog, setOnboardingDialog] = useState<{
    open: boolean;
    userId: number | null;
    userName: string;
    currentStep: number | null;
  }>({
    open: false,
    userId: null,
    userName: "",
    currentStep: null,
  });

  const EMPTY_FILTERS = {
    Email: "",
    Name: "",
    Country: "",
    Status: "All",
    LoginMethods: [] as string[],
    IsLockedOut: "All",
  };

  const [inputs, setInputs] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  // Debounce inputs → API filters
  useEffect(() => {
    const t = setTimeout(() => {
      setFilters(inputs);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(t);
  }, [inputs]);

  // Fetch users with debounced filters
  const { users, pagination, isFetching, isError, refetch } = useUsers({
    Email: filters.Email,
    Name: filters.Name,
    Country: filters.Country,
    Status: filters.Status,
    LoginMethods: filters.LoginMethods,
    IsLockedOut: filters.IsLockedOut,
    PageNumber: currentPage,
    PageSize: DEFAULT_PAGE_SIZE,
  });

  const handleClearFilters = () => {
    setInputs(EMPTY_FILTERS);
    setCurrentPage(1);
  };

  const hasActiveFilters =
    inputs.Status !== "All" ||
    inputs.Email ||
    inputs.Name ||
    inputs.Country ||
    inputs.LoginMethods.length > 0 ||
    inputs.IsLockedOut !== "All";

  // Unlock user handler
  const handleUnlockUser = (userId: number, userName: string) => {
    // Find the user to get lockoutEnd
    const user = users?.find((u) => u.userId === userId);
    setUnlockDialog({
      open: true,
      userId,
      userName,
      userLockoutEnd: user?.lockoutEnd || null,
    });
  };

  const handleSetOnboardingStep = (userId: number, userName: string, currentStep: number | null) => {
    setOnboardingDialog({ open: true, userId, userName, currentStep });
  };

  const handleUnlockSuccess = (message: string) => {
    toast.success(message || "User unlocked successfully");
    // Close dialog
    setUnlockDialog((prev) => ({ ...prev, open: false }));
    // Refetch to update the table
    refetch();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground mt-2">Manage platform users and track their activity</p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl bg-card border text-card-foreground shadow-sm">
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              <h2 className="text-lg font-semibold">Filters</h2>
            </div>
            {hasActiveFilters && (
              <Button onClick={handleClearFilters} variant="outline" size="sm">
                <X className="mr-1.5 h-3.5 w-3.5" />
                Clear
              </Button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Email Input */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Search by email"
                value={inputs.Email}
                onChange={(e) => setInputs((p) => ({ ...p, Email: e.target.value }))}
                className="rounded-full bg-white/55 dark:bg-white/5"
              />
            </div>

            {/* Name Input */}
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Search by name"
                value={inputs.Name}
                onChange={(e) => setInputs((p) => ({ ...p, Name: e.target.value }))}
                className="rounded-full bg-white/55 dark:bg-white/5"
              />
            </div>

            {/* Country Input */}
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                type="text"
                placeholder="Search by country"
                value={inputs.Country}
                onChange={(e) => setInputs((p) => ({ ...p, Country: e.target.value }))}
                className="rounded-full bg-white/55 dark:bg-white/5"
              />
            </div>

            {/* Account Status Select */}
            <div className="space-y-2">
              <Label htmlFor="status">Account Status</Label>
              <Select value={inputs.Status} onValueChange={(v) => setInputs((p) => ({ ...p, Status: v }))}>
                <SelectTrigger id="status" className="w-full rounded-full bg-white/55">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="true">Approved</SelectItem>
                  <SelectItem value="false">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Lock Status Select */}
            <div className="space-y-2">
              <Label htmlFor="lockedOut">Lock Status</Label>
              <Select value={inputs.IsLockedOut} onValueChange={(v) => setInputs((p) => ({ ...p, IsLockedOut: v }))}>
                <SelectTrigger id="lockedOut" className="w-full rounded-full bg-white/55">
                  <SelectValue placeholder="Select lock status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="true">Locked Out</SelectItem>
                  <SelectItem value="false">Active</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Login Methods Multi-Select */}
            <div className="space-y-2">
              <Label>Login Methods</Label>
              <MultiSelectTagInput
                options={[
                  { value: "facebook", label: "Facebook" },
                  { value: "meta", label: "Meta" },
                  { value: "instagram", label: "Instagram" },
                  { value: "tiktok", label: "TikTok" },
                ]}
                value={inputs.LoginMethods}
                onChange={(v) => setInputs((p) => ({ ...p, LoginMethods: v }))}
                placeholder="Select login methods..."
                inputPlaceholder="Search methods..."
                className="rounded-full bg-white/55 dark:bg-white/5"
              />
            </div>
          </div>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm">
              <span className="font-medium">Active filters:</span>
              <div className="flex flex-wrap items-center gap-1 text-muted-foreground">
                {inputs.Email && (
                  <>
                    <span>Email: {inputs.Email}</span>
                    {(inputs.Name || inputs.Country || inputs.Status !== "All" || inputs.IsLockedOut !== "All") && (
                      <span>•</span>
                    )}
                  </>
                )}
                {inputs.Name && (
                  <>
                    <span>Name: {inputs.Name}</span>
                    {(inputs.Country || inputs.Status !== "All" || inputs.IsLockedOut !== "All") && <span>•</span>}
                  </>
                )}
                {inputs.Country && (
                  <>
                    <span>Country: {inputs.Country}</span>
                    {(inputs.Status !== "All" || inputs.IsLockedOut !== "All") && <span>•</span>}
                  </>
                )}
                {inputs.Status !== "All" && (
                  <>
                    <span>Status: {inputs.Status === "true" ? "Approved" : "Pending"}</span>
                    {(inputs.LoginMethods.length > 0 || inputs.IsLockedOut !== "All") && <span>•</span>}
                  </>
                )}
                {inputs.LoginMethods.length > 0 && (
                  <>
                    <span>
                      Login: {inputs.LoginMethods.map((m) => m.charAt(0).toUpperCase() + m.slice(1)).join(", ")}
                    </span>
                    {inputs.IsLockedOut !== "All" && <span>•</span>}
                  </>
                )}
                {inputs.IsLockedOut !== "All" && (
                  <span>Lock: {inputs.IsLockedOut === "true" ? "Locked Out" : "Active"}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Loading State - Shows skeleton when fetching */}
      {isFetching && (
        <div className="rounded-xl bg-card border text-card-foreground shadow-sm p-6">
          <UsersTableSkeleton />
        </div>
      )}

      {/* Error State */}
      {!isFetching && isError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Failed to load users. Please try again.</AlertDescription>
        </Alert>
      )}

      {/* Table or Empty State */}
      {!isFetching && !isError && users && (
        <>
          {users.length > 0 ? (
            <>
              <UsersTable users={users} onUnlockUser={handleUnlockUser} onSetOnboardingStep={handleSetOnboardingStep} />

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <SmartPagination
                  currentPage={currentPage}
                  totalPages={pagination.totalPages}
                  onPageChange={setCurrentPage}
                />
              )}
            </>
          ) : (
            /* Empty State - No results match filters */
            <div className="rounded-xl bg-card border text-card-foreground shadow-sm">
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="bg-muted rounded-full p-6 mb-4">
                  <Search className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No users found</h3>
                <p className="text-muted-foreground text-sm text-center max-w-md mb-6">
                  No users match your current filter criteria. Try adjusting your filters or clear them to see all
                  users.
                </p>
                {hasActiveFilters && (
                  <Button onClick={handleClearFilters} variant="outline">
                    <X className="mr-1.5 h-4 w-4" />
                    Clear all filters
                  </Button>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Set Onboarding Step Dialog */}
      {onboardingDialog.userId && (
        <SetOnboardingStepDialog
          userId={onboardingDialog.userId}
          userName={onboardingDialog.userName}
          currentStep={onboardingDialog.currentStep}
          open={onboardingDialog.open}
          onOpenChange={(open) => setOnboardingDialog((prev) => ({ ...prev, open }))}
          onSuccess={() => refetch()}
        />
      )}

      {/* Unlock User Dialog */}
      {unlockDialog.userId && (
        <UnlockUserDialog
          userId={unlockDialog.userId}
          userName={unlockDialog.userName}
          userLockoutEnd={unlockDialog.userLockoutEnd}
          open={unlockDialog.open}
          onOpenChange={(open) => setUnlockDialog((prev) => ({ ...prev, open }))}
          onSuccess={(message) => handleUnlockSuccess(message)}
        />
      )}
    </div>
  );
};
