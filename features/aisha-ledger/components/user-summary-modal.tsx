"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SummaryCards } from "@/features/aisha-ledger/components/summary-cards";
import { useAishaLedgerSummary } from "@/features/aisha-ledger/hooks/use-aisha-ledger";

interface UserSummaryModalProps {
  userId: number | undefined;
  userName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const UserSummaryModal = ({ userId, userName, open, onOpenChange }: UserSummaryModalProps) => {
  const { summary, isLoading } = useAishaLedgerSummary(userId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[640px]" data-testid="user-summary-modal">
        <DialogHeader>
          <DialogTitle>Ledger Summary - {userName}</DialogTitle>
        </DialogHeader>
        <SummaryCards summary={summary} isLoading={isLoading} className="grid gap-4 grid-cols-1 sm:grid-cols-2" />
      </DialogContent>
    </Dialog>
  );
};
