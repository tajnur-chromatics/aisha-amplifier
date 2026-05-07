"use client";

import { AlertTriangle, Coins, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserCredit } from "@/features/users/hooks/use-user-credit";
import { creditTone, type StatusTone, toneBadgeClasses } from "@/lib/status-tone";
import { cn } from "@/lib/utils";
import { CreditAdjustmentDialog } from "./credit-adjustment-dialog";

interface CreditBalanceCardProps {
  userId: number;
  userName: string;
}

const toneLabel: Record<StatusTone, string> = {
  healthy: "Healthy balance",
  warning: "Running low",
  blocking: "Support blocker",
  neutral: "No credit data",
};

const toneCopy: Record<StatusTone, string> = {
  healthy: "There is enough credit available for normal generation activity right now.",
  warning: "Generation may stall soon. Support should consider topping up this account.",
  blocking: "This balance is low enough to block generation or cause immediate support tickets.",
  neutral: "No credit history was returned for this user yet.",
};

export const CreditBalanceCard = ({ userId, userName }: CreditBalanceCardProps) => {
  const { credit, isLoading } = useUserCredit(userId);
  const [addOpen, setAddOpen] = useState(false);
  const [deductOpen, setDeductOpen] = useState(false);

  const balance = credit?.balance ?? 0;
  const totalPurchased = credit?.totalPurchased ?? 0;
  const used = Math.max(0, totalPurchased - balance);
  const tone = creditTone(balance);

  return (
    <>
      <section className="rounded-3xl border bg-card p-4 sm:p-5" data-section="credit-balance">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-300">
                  <Coins className="h-4 w-4" />
                </div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Credit balance
                </div>
              </div>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">Generation credit status</h3>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                Credits are consumed when the user generates content. Under 50 is low, and under 10 becomes a real
                support blocker.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" className="gap-2" onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4" />
                Add
              </Button>
              <Button variant="outline" size="sm" className="gap-2" onClick={() => setDeductOpen(true)}>
                <Minus className="h-4 w-4" />
                Deduct
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="grid gap-3 sm:grid-cols-3">
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
            </div>
          ) : (
            <>
              <div className="rounded-2xl border bg-background/40 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div
                      className={cn("inline-flex rounded-full px-3 py-1 text-xs font-semibold", toneBadgeClasses[tone])}
                    >
                      {toneLabel[tone]}
                    </div>
                    <div className="mt-3 flex flex-wrap items-end gap-2">
                      <span className="text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                        {balance.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </span>
                      <span className="pb-1 text-sm text-muted-foreground">credits available</span>
                    </div>
                  </div>

                  {tone === "warning" || tone === "blocking" ? (
                    <div className="inline-flex items-start gap-2 rounded-2xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-sm text-amber-800 dark:text-amber-200">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{toneCopy[tone]}</span>
                    </div>
                  ) : (
                    <p className="max-w-sm text-sm leading-6 text-muted-foreground">{toneCopy[tone]}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <FactCard
                  label="Purchased total"
                  value={totalPurchased.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                />
                <FactCard label="Used so far" value={used.toLocaleString(undefined, { maximumFractionDigits: 2 })} />
                <FactCard
                  label="Operational read"
                  value={
                    tone === "blocking"
                      ? "Generation likely blocked"
                      : tone === "warning"
                        ? "Watch closely"
                        : totalPurchased > 0
                          ? "No immediate credit issue"
                          : "No purchase history yet"
                  }
                />
              </div>
            </>
          )}
        </div>
      </section>

      <CreditAdjustmentDialog userId={userId} userName={userName} mode="add" open={addOpen} onOpenChange={setAddOpen} />
      <CreditAdjustmentDialog
        userId={userId}
        userName={userName}
        mode="deduct"
        open={deductOpen}
        onOpenChange={setDeductOpen}
      />
    </>
  );
};

const FactCard = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-2xl border bg-background/40 p-4">
    <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
    <div className="mt-2 text-lg font-semibold text-foreground tabular-nums">{value}</div>
  </div>
);
