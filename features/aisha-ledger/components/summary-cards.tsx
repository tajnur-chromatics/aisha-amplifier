"use client";

import { Banknote, TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AishaLedgerSummary } from "@/features/aisha-ledger/types";
import { formatCurrency } from "@/features/aisha-ledger/utils/format";
import { cn } from "@/lib/utils";

interface SummaryCardsProps {
  summary: AishaLedgerSummary | undefined;
  isLoading: boolean;
  className?: string;
}

const DEFAULT_GRID = "grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4";

export const SummaryCards = ({ summary, isLoading, className }: SummaryCardsProps) => {
  const gridClassName = className ?? DEFAULT_GRID;

  if (isLoading) {
    return (
      <div className={gridClassName}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-lg" />
        ))}
      </div>
    );
  }

  if (!summary) {
    return (
      <div className={gridClassName}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="bg-muted/30">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                <Skeleton className="h-4 w-24" />
              </CardTitle>
              <Skeleton className="h-4 w-4 rounded" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-7 w-28" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Balance",
      value: formatCurrency(summary.balance),
      icon: Banknote,
      className: "text-blue-600 dark:text-blue-400",
    },
    {
      title: "Total Credit",
      value: formatCurrency(summary.totalCredit),
      icon: TrendingUp,
      className: "text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Total Debit",
      value: formatCurrency(summary.totalDebit),
      icon: TrendingDown,
      className: "text-red-600 dark:text-red-400",
    },
    {
      title: "Credit / Debit Transactions",
      value: `${summary.totalCreditTransactionCount} / ${summary.totalDebitTransactionCount}`,
      icon: Banknote,
      className: "text-purple-600 dark:text-purple-400",
    },
  ];

  return (
    <div className={gridClassName}>
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground truncate">{card.title}</CardTitle>
            <card.icon className={cn("h-4 w-4", card.className)} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
