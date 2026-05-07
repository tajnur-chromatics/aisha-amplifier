"use client";

import { AlertTriangle, Coins, RefreshCw, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { motion } from "motion/react";

import { NumberTicker } from "@/components/magicui/number-ticker";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserCredit } from "@/features/billing/hooks/use-user-credit";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/utils/format";

function CreditOverviewSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="credit-overview-skeleton">
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i} className="relative h-full overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-7 w-28" />
                <Skeleton className="h-3 w-36" />
              </div>
            </div>
            {i === 2 && (
              <div className="mt-4">
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: "easeOut" as const },
  }),
};

interface CreditOverviewCardsProps {
  userId?: number;
}

export function CreditOverviewCards({ userId }: CreditOverviewCardsProps) {
  const { balance, rawBalance, totalPurchased, isLoading, error, refetch } = useUserCredit(userId);

  if (isLoading) return <CreditOverviewSkeleton />;

  if (error) {
    return (
      <Card className="border-destructive/50 bg-destructive/5">
        <CardContent className="flex items-center gap-3 p-4">
          <AlertTriangle className="text-destructive h-5 w-5 shrink-0" />
          <p className="text-destructive text-sm">Failed to load credit balance.</p>
          <Button variant="outline" size="sm" className="ml-auto shrink-0 gap-1.5" onClick={() => refetch()}>
            <RefreshCw className="h-3 w-3" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const totalUsed = Math.max(0, totalPurchased - rawBalance);
  const usagePercentage = totalPurchased > 0 ? Math.min(100, (totalUsed / totalPurchased) * 100) : 0;
  const isLow = balance <= 10 && totalPurchased > 0;
  const isHealthy = usagePercentage <= 80;

  const cards = [
    {
      title: "Available Balance",
      value: balance,
      icon: Wallet,
      gradient: isLow
        ? "from-red-500/15 to-orange-500/10 dark:from-red-500/25 dark:to-orange-500/15"
        : "from-emerald-500/15 to-teal-500/10 dark:from-emerald-500/25 dark:to-teal-500/15",
      iconBg: isLow ? "bg-linear-to-br from-red-500 to-orange-500" : "bg-linear-to-br from-emerald-500 to-teal-500",
      textColor: isLow ? "text-red-700 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400",
      subtitle:
        totalPurchased === 0
          ? "No credits yet - purchase to get started"
          : isLow
            ? "Low balance - consider purchasing more"
            : "Credits ready to use",
    },
    {
      title: "Total Purchased",
      value: totalPurchased,
      icon: Coins,
      gradient: "from-amber-500/15 to-yellow-500/10 dark:from-amber-500/25 dark:to-yellow-500/15",
      iconBg: "bg-linear-to-br from-amber-500 to-yellow-500",
      textColor: "text-amber-700 dark:text-amber-400",
      subtitle: totalPurchased === 0 ? "No purchases yet" : "Lifetime credit purchases",
    },
    {
      title: "Total Used",
      value: totalUsed,
      icon: isHealthy ? TrendingUp : TrendingDown,
      gradient: isHealthy
        ? "from-blue-500/15 to-indigo-500/10 dark:from-blue-500/25 dark:to-indigo-500/15"
        : "from-orange-500/15 to-red-500/10 dark:from-orange-500/25 dark:to-red-500/15",
      iconBg: isHealthy ? "bg-linear-to-br from-blue-500 to-indigo-500" : "bg-linear-to-br from-orange-500 to-red-500",
      textColor: isHealthy ? "text-blue-700 dark:text-blue-400" : "text-orange-700 dark:text-orange-400",
      subtitle: `${formatNumber(usagePercentage, { minDecimals: 0 })}% of total credits`,
      showProgress: true,
      progressValue: usagePercentage,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="credit-overview-cards">
      {cards.map((card, i) => (
        <motion.div key={card.title} custom={i} initial="hidden" animate="visible" variants={cardVariants}>
          <Card className="group relative h-full overflow-hidden border transition-shadow duration-300 hover:shadow-lg">
            <div
              className={cn(
                "pointer-events-none absolute inset-0 bg-linear-to-br opacity-60 transition-opacity duration-300 group-hover:opacity-100",
                card.gradient,
              )}
            />
            <CardContent className="relative p-6">
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-lg transition-transform duration-300 group-hover:scale-110",
                    card.iconBg,
                  )}
                >
                  <card.icon className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">{card.title}</p>
                  <div className="flex items-baseline gap-1.5">
                    <NumberTicker
                      value={card.value}
                      decimalPlaces={2}
                      damping={40}
                      stiffness={200}
                      className={cn("text-2xl font-bold tracking-tight", card.textColor)}
                    />
                  </div>
                  <p className="text-muted-foreground mt-0.5 text-xs">{card.subtitle}</p>
                </div>
              </div>
              {card.showProgress && (
                <div className="mt-4">
                  <Progress
                    value={card.progressValue}
                    className={cn(
                      "h-2",
                      isHealthy
                        ? "*:data-[slot=progress-indicator]:bg-blue-500"
                        : "*:data-[slot=progress-indicator]:bg-orange-500",
                    )}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
