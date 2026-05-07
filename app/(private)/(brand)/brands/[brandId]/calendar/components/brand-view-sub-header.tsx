"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { Play, Settings, Pause, Info } from "lucide-react";
import { toast } from "sonner";
import FacebookLogo from "@/assets/logos/facebook";

interface BrandViewSubHeaderProps {
  selectedBrandAccountId?: number;
  onBrandChange: (accountId: number | undefined) => void;
}

export function BrandViewSubHeader({
  selectedBrandAccountId,
  onBrandChange,
}: BrandViewSubHeaderProps) {
  const { data: pages } = useConnectedPages();

  const selectedPage = pages?.find(
    (p) => p.userPageTokenId === selectedBrandAccountId
  );

  const handleBrandChange = (value: string) => {
    if (value === "all") {
      onBrandChange(undefined);
    } else {
      onBrandChange(parseInt(value, 10));
    }
  };

  const handleComingSoon = () => {
    toast.info("Coming soon");
  };

  return (
    <div className="bg-white dark:bg-card p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        {/* Brand Selector */}
        <Select
          value={selectedBrandAccountId?.toString() ?? "all"}
          onValueChange={handleBrandChange}
        >
          <SelectTrigger className="w-auto min-w-[140px] md:min-w-[160px] !h-[50px] rounded-xl bg-background dark:bg-accent border-none shadow-none gap-2 font-medium text-sm px-3">
            <SelectValue placeholder="Select brand" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Brands</SelectItem>
            {pages?.map((page) => (
              <SelectItem
                key={page.userPageTokenId}
                value={page.userPageTokenId.toString()}
              >
                <div className="flex items-center gap-2">
                  <FacebookLogo className="h-4 w-4" />
                  {page.pageName}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* AI Insight text */}
        {selectedPage && (
          <span className="text-sm text-primary font-medium truncate hidden md:inline-flex items-center gap-1.5">
            <Info className="h-5 w-5 text-info shrink-0" />
            {selectedPage.pageName} is optimized for emotional reels and evening
            publishing.
          </span>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 md:gap-3 shrink-0 overflow-x-auto scrollbar-hide">
        <Button
          variant="outline"
          className="rounded-[14px] gap-2 px-3 md:px-[18px] py-2.5 md:py-3 h-auto bg-background dark:bg-accent border-border text-info font-semibold text-sm whitespace-nowrap"
          onClick={handleComingSoon}
        >
          <Play className="h-4 w-4" />
          <span className="hidden sm:inline">Run AI Plan</span>
        </Button>
        <Button
          variant="outline"
          className="rounded-xl gap-2 px-3 md:px-4 py-2.5 md:py-3 h-auto bg-background dark:bg-accent border-border text-primary font-medium text-sm whitespace-nowrap"
          onClick={handleComingSoon}
        >
          <span className="hidden sm:inline">Adjust Strategy</span>
          <Settings className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          className="rounded-xl gap-2 px-3 md:px-4 py-2.5 md:py-3 h-auto bg-background dark:bg-accent border-border text-primary font-medium text-sm whitespace-nowrap"
          onClick={handleComingSoon}
        >
          <span className="hidden sm:inline">Pause Publishing</span>
          <Pause className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
