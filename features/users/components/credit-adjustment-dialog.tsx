"use client";

import { Loader2, Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditUsageOperation } from "@/features/billing/types/credit-usage-types";
import { useAddUserCredit, useDeductUserCredit, useUserCredit } from "@/features/users/hooks/use-user-credit";

interface CreditAdjustmentDialogProps {
  userId: number;
  userName: string;
  mode: "add" | "deduct";
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreditAdjustmentDialog = ({ userId, userName, mode, open, onOpenChange }: CreditAdjustmentDialogProps) => {
  const { credit } = useUserCredit(userId);
  const addCredit = useAddUserCredit();
  const deductCredit = useDeductUserCredit();
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (open) setAmount("");
  }, [open]);

  const parsedAmount = Number(amount);
  const isValidAmount = Number.isFinite(parsedAmount) && parsedAmount > 0;

  const handleSubmit = () => {
    if (!isValidAmount) return;

    const payload = { userId, operation: CreditUsageOperation.Unknown, amount: parsedAmount };
    const mutation = mode === "add" ? addCredit : deductCredit;
    const verb = mode === "add" ? "Added" : "Deducted";

    mutation.mutate(payload, {
      onSuccess: () => {
        toast.success(`${verb} ${parsedAmount.toLocaleString()} credits`);
        onOpenChange(false);
      },
      onError: () => toast.error(`Failed to ${mode} credits`),
    });
  };

  const isPending = addCredit.isPending || deductCredit.isPending;
  const isAdd = mode === "add";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div
              className={
                isAdd
                  ? "bg-emerald-100 dark:bg-emerald-900/30 rounded-full p-2"
                  : "bg-red-100 dark:bg-red-900/30 rounded-full p-2"
              }
            >
              {isAdd ? (
                <Plus className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Minus className="h-5 w-5 text-red-600 dark:text-red-400" />
              )}
            </div>
            <DialogTitle>{isAdd ? "Add Credits" : "Deduct Credits"}</DialogTitle>
          </div>
          <DialogDescription>
            {isAdd ? "Top up" : "Remove credits from"} <span className="font-semibold text-foreground">{userName}</span>
            's account. Current balance:{" "}
            <span className="font-semibold tabular-nums text-foreground">
              {credit?.balance?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ??
                "0.00"}
            </span>{" "}
            credits.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-2">
          <Label htmlFor="credit-amount">Amount</Label>
          <Input
            id="credit-amount"
            type="number"
            min="0"
            step="0.01"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus
            data-testid="credit-amount-input"
          />
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!amount || !isValidAmount || isPending}
            variant={isAdd ? "default" : "destructive"}
            data-testid="credit-submit-button"
            className={isAdd ? "bg-emerald-600 hover:bg-emerald-700 text-white" : undefined}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isAdd ? "Adding..." : "Deducting..."}
              </>
            ) : isAdd ? (
              "Add Credits"
            ) : (
              "Deduct Credits"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
