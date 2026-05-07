"use client";

import { useEffect, useState } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { PlatformType } from "@/features/scheduling/types";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import type { CalendarFilters, CalendarStatusFilter } from "../types";

interface CalendarFilterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: CalendarFilters;
  onFiltersChange: (filters: CalendarFilters) => void;
}

export function CalendarFilterDialog({ open, onOpenChange, filters, onFiltersChange }: CalendarFilterDialogProps) {
  const { data: pages } = useConnectedPages();

  // Draft state - only updates parent on Apply
  const [draftFilters, setDraftFilters] = useState<CalendarFilters>(filters);

  // Reset draft when dialog opens
  useEffect(() => {
    if (open) {
      setDraftFilters(filters);
    }
  }, [open, filters]);

  // Get account/page options based on selected platform
  const getAccountOptions = () => {
    const allOption = { id: "all", label: "All", platform: "all" as const };

    if (draftFilters.platform === "instagram") {
      // Instagram accounts only - pages that have Instagram connected
      const instagramAccounts =
        pages
          ?.filter((page) => page.instagramUsername)
          .map((page) => ({
            id: page.userPageTokenId.toString(),
            label: `@${page.instagramUsername}`,
            platform: "instagram" as const,
          })) || [];
      return [{ ...allOption, label: "All Accounts" }, ...instagramAccounts];
    }

    if (draftFilters.platform === "facebook") {
      // Facebook pages - ALL pages have a pageName
      const facebookPages =
        pages
          ?.filter((page) => page.loginMethod !== "instagram")
          .map((page) => ({
            id: page.userPageTokenId.toString(),
            label: page.pageName,
            platform: "facebook" as const,
          })) || [];
      return [{ ...allOption, label: "All Pages" }, ...facebookPages];
    }

    // TikTok - no selector needed, handled separately
    if (draftFilters.platform === "tiktok") {
      return [];
    }

    // All platforms - show Facebook and Instagram accounts
    // When "All Platforms" is selected, show both Facebook and Instagram entries for pages that have both
    //
    // NOTE: TikTok is intentionally excluded because:
    // - TikTok uses userTikTokTokenId (different from userPageTokenId)
    // - Backend API only supports filtering by userPageTokenId
    // - Including TikTok would create a non-functional filter
    // - When "TikTok" platform is selected, account selector is hidden (single account)
    const allAccounts: { id: string; label: string; platform: "all" | "facebook" | "instagram" }[] = [];

    pages?.forEach((page) => {
      if (page.loginMethod !== "instagram") {
        allAccounts.push({
          id: page.userPageTokenId.toString(),
          label: page.pageName,
          platform: "facebook" as const,
        });
      }

      if (page.instagramUsername) {
        allAccounts.push({
          id: page.userPageTokenId.toString(),
          label: `@${page.instagramUsername}`,
          platform: "instagram" as const,
        });
      }
    });

    return [{ ...allOption, label: "All Accounts" }, ...allAccounts];
  };

  const accountOptions = getAccountOptions();
  const showAccountSelector = draftFilters.platform !== "tiktok" && draftFilters.platform !== "all";

  // Dynamic label based on platform
  const getAccountLabel = () => {
    if (draftFilters.platform === "facebook") return "Page";
    return "Account";
  };

  const handlePlatformChange = (platform: PlatformType | "all") => {
    // Reset account when platform changes
    setDraftFilters({ ...draftFilters, platform, accountId: undefined });
  };

  const handleStatusChange = (status: CalendarStatusFilter) => {
    setDraftFilters({ ...draftFilters, status });
  };

  const handleAccountChange = (accountId: string) => {
    if (accountId === "all") {
      setDraftFilters({ ...draftFilters, accountId: undefined });
    } else {
      setDraftFilters({ ...draftFilters, accountId: parseInt(accountId, 10) });
    }
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      platform: "all" as const,
      status: "all" as const,
      accountId: undefined,
    };
    setDraftFilters(clearedFilters);
    onFiltersChange(clearedFilters);
    onOpenChange(false);
  };

  const handleApply = () => {
    onFiltersChange(draftFilters);
    onOpenChange(false);
  };

  const hasActiveFilters = filters.platform !== "all" || filters.status !== "all" || filters.accountId !== undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Filter Calendar</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Platform Filter */}
          <div className="space-y-2">
            <Label>Platform</Label>
            <Select value={draftFilters.platform} onValueChange={handlePlatformChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Platforms" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                <SelectItem value="instagram">
                  <div className="flex items-center gap-2">
                    <InstagramLogo className="h-4 w-4" />
                    Instagram
                  </div>
                </SelectItem>
                <SelectItem value="facebook">
                  <div className="flex items-center gap-2">
                    <FacebookLogo className="h-4 w-4" />
                    Facebook
                  </div>
                </SelectItem>
                <SelectItem value="tiktok">
                  <div className="flex items-center gap-2">
                    <TikTokLogo className="h-4 w-4" />
                    TikTok
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Account/Page Filter - Dynamic based on platform, hidden for TikTok */}
          {showAccountSelector && (
            <div className="space-y-2">
              <Label>{getAccountLabel()}</Label>
              <Select value={draftFilters.accountId?.toString() || "all"} onValueChange={handleAccountChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={draftFilters.platform === "facebook" ? "All Pages" : "All Accounts"} />
                </SelectTrigger>
                <SelectContent>
                  {accountOptions.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      <div className="flex items-center gap-2">
                        {account.platform === "instagram" && <InstagramLogo className="h-4 w-4" />}
                        {account.platform === "facebook" && <FacebookLogo className="h-4 w-4" />}
                        {account.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Status Filter - Radio Buttons */}
          <div className="space-y-3">
            <Label>Status</Label>
            <RadioGroup
              value={draftFilters.status}
              onValueChange={handleStatusChange}
              className="flex flex-wrap items-center gap-x-6 gap-y-3"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="all" id="status-all" />
                <Label htmlFor="status-all" className="font-normal cursor-pointer">
                  All
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="scheduled" id="status-scheduled" />
                <Label htmlFor="status-scheduled" className="font-normal cursor-pointer">
                  Scheduled
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="published" id="status-published" />
                <Label htmlFor="status-published" className="font-normal cursor-pointer">
                  Published
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="draft" id="status-draft" />
                <Label htmlFor="status-draft" className="font-normal cursor-pointer">
                  Draft
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="blocked" id="status-blocked" />
                <Label htmlFor="status-blocked" className="font-normal cursor-pointer">
                  Blocked
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="failed" id="status-failed" />
                <Label htmlFor="status-failed" className="font-normal cursor-pointer">
                  Failed
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between pt-2">
          <Button variant="ghost" onClick={handleClearFilters} disabled={!hasActiveFilters}>
            Clear Filters
          </Button>
          <Button onClick={handleApply}>Apply</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
