"use client";

import { CreditCard, Loader2, Minus, Plus } from "lucide-react";
import { useState } from "react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { CreditUsageOperation } from "@/features/billing/types/credit-usage-types";
import { useAddUserCredit, useDeductUserCredit, useUserCredit } from "@/features/users/hooks/use-user-credit";

interface UserCreditManagementProps {
  userId: number;
  userName: string;
}

export const UserCreditManagement = ({ userId, userName }: UserCreditManagementProps) => {
  const { credit, isLoading } = useUserCredit(userId);
  const addCredit = useAddUserCredit();
  const deductCredit = useDeductUserCredit();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"add" | "deduct">("add");
  const [creditAmount, setCreditAmount] = useState("");

  const openDialog = (mode: "add" | "deduct") => {
    setDialogMode(mode);
    setCreditAmount("");
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    const amount = parseFloat(creditAmount);
    if (isNaN(amount) || amount <= 0) return;

    const payload = { userId, operation: CreditUsageOperation.Unknown, amount };

    if (dialogMode === "add") {
      addCredit.mutate(payload, {
        onSuccess: () => {
          toast.success(`Added ${amount} credits successfully`);
          setDialogOpen(false);
        },
        onError: () => toast.error("Failed to add credits"),
      });
    } else {
      deductCredit.mutate(payload, {
        onSuccess: () => {
          toast.success(`Deducted ${amount} credits successfully`);
          setDialogOpen(false);
        },
        onError: () => toast.error("Failed to deduct credits"),
      });
    }
  };

  return (
    <>
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
          <CreditCard className="w-4 h-4" />
          Credit Balance
        </h3>
        {isLoading ? (
          <div className="flex gap-3">
            <Skeleton className="h-20 flex-1" />
            <Skeleton className="h-20 flex-1" />
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Current Balance</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {credit?.balance?.toFixed(2) ?? "0.00"}
              </p>
            </div>
            <div className="flex-1 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Purchased</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {credit?.totalPurchased?.toFixed(2) ?? "0.00"}
              </p>
            </div>
            <div className="flex sm:flex-col gap-2 sm:w-32">
              <Button
                size="sm"
                variant="ghost"
                className="flex-1 gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white hover:text-white"
                onClick={() => openDialog("add")}
                data-testid="add-credit-button"
              >
                <Plus className="w-4 h-4" />
                Add
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="flex-1 gap-1.5"
                onClick={() => openDialog("deduct")}
                data-testid="deduct-credit-button"
              >
                <Minus className="w-4 h-4" />
                Deduct
              </Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialogMode === "add" ? "Add Credits" : "Deduct Credits"}</DialogTitle>
            <DialogDescription>
              {dialogMode === "add"
                ? `Add credits to ${userName}'s account.`
                : `Deduct credits from ${userName}'s account.`}{" "}
              Current balance: {credit?.balance?.toFixed(2) ?? "0.00"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="credit-amount">Amount</Label>
              <Input
                id="credit-amount"
                type="number"
                min="0"
                step="0.01"
                placeholder="Enter amount"
                value={creditAmount}
                onChange={(e) => setCreditAmount(e.target.value)}
                data-testid="credit-amount-input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!creditAmount || parseFloat(creditAmount) <= 0 || addCredit.isPending || deductCredit.isPending}
              variant={dialogMode === "deduct" ? "destructive" : "default"}
              data-testid="credit-submit-button"
            >
              {(addCredit.isPending || deductCredit.isPending) && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
              {dialogMode === "add" ? "Add Credits" : "Deduct Credits"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
