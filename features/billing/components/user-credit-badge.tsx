"use client";

import { Coins, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { NumberTicker } from "@/components/magicui/number-ticker";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useUserCredit } from "@/features/billing/hooks/use-user-credit";
import { cn } from "@/lib/utils";

const formatCredits = (value: number) => Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);

const formatCompact = (value: number): string => {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (value >= 100_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return formatCredits(value);
};

export function UserCreditBadge() {
  const { balance, rawBalance, totalPurchased, isLoading, error } = useUserCredit();

  if (error) return null;

  const isLow = !isLoading && balance <= 10;
  const displayBalance = Math.floor(balance);
  const isCompact = displayBalance > 99_999;

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href="/billing"
            data-testid="user-credit-badge"
            aria-label={`Remaining credits: ${formatCredits(displayBalance)}`}
            className={cn(
              "group relative inline-flex items-center gap-2 h-11 pl-2 pr-3 rounded-full w-26",
              "bg-gradient-to-r from-amber-100 via-yellow-50 to-amber-100",
              "dark:from-amber-500/20 dark:via-amber-400/15 dark:to-yellow-500/20",
              "ring-1 ring-amber-500/50 dark:ring-amber-400/40",
              "shadow-sm hover:shadow-md hover:ring-amber-600/70 dark:hover:ring-amber-300/60",
              "transition-all duration-300 cursor-pointer",
              isLow &&
                "bg-gradient-to-r from-red-100 via-red-50 to-orange-100 dark:from-red-500/20 dark:via-red-400/15 dark:to-orange-500/20 ring-red-500/60 hover:ring-red-600/80 dark:ring-red-400/50",
            )}
          >
            <motion.span
              initial={{ rotate: -15, scale: 0.8, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className={cn(
                "flex items-center justify-center w-7 h-7 rounded-full",
                "bg-gradient-to-br from-amber-400 to-yellow-500 text-white shadow-inner",
                "group-hover:scale-110 transition-transform duration-300",
                isLow && "from-red-500 to-orange-500",
              )}
            >
              <Coins className="w-4 h-4" />
            </motion.span>

            <span className="flex flex-col leading-tight">
              <span
                className={cn(
                  "text-[10px] font-semibold uppercase tracking-wide",
                  "text-amber-700 dark:text-amber-300",
                  isLow && "text-red-700 dark:text-red-300",
                )}
              >
                Credits
              </span>
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-700 dark:text-amber-300" />
              ) : isCompact ? (
                <span
                  className={cn(
                    "text-sm font-bold tabular-nums",
                    "text-amber-950 dark:text-amber-50",
                    isLow && "text-red-700 dark:text-red-300",
                  )}
                >
                  {formatCompact(displayBalance)}
                </span>
              ) : (
                <NumberTicker
                  key={displayBalance}
                  value={displayBalance}
                  className={cn(
                    "text-sm font-bold tabular-nums",
                    "text-amber-950 dark:text-amber-50",
                    isLow && "text-red-700 dark:text-red-300",
                  )}
                />
              )}
            </span>

            {isLow && !isLoading && (
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75 animate-ping" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
              </span>
            )}
          </Link>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end" className="text-xs">
          <div className="space-y-1">
            <p className="font-semibold text-white">
              {formatCredits(displayBalance)} credit{displayBalance === 1 ? "" : "s"} remaining
            </p>
            {totalPurchased > 0 && <p className="text-white/80">Total purchased: {formatCredits(totalPurchased)}</p>}
            {rawBalance < 0 && <p className="font-medium text-amber-200">You have exceeded your credit allowance.</p>}
            <p className="text-white/75">Click to manage billing</p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
