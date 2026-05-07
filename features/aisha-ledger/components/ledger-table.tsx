"use client";

import { format } from "date-fns";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AishaLedgerEntry } from "@/features/aisha-ledger/types";
import { formatCurrency } from "@/features/aisha-ledger/utils/format";
import { parseBackendTimestamp } from "@/utils/date";

interface LedgerTableProps {
  entries: AishaLedgerEntry[];
  onViewSummary?: (entry: AishaLedgerEntry) => void;
}

export const LedgerTable = ({ entries, onViewSummary }: LedgerTableProps) => (
  <div className="rounded-xl border overflow-hidden">
    <Table className="bg-card">
      <TableHeader>
        <TableRow>
          <TableHead>Ledger ID</TableHead>
          <TableHead>User ID</TableHead>
          <TableHead>User Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Date</TableHead>
          <TableHead className="text-right">Opening Balance</TableHead>
          <TableHead className="text-right">Total Debit</TableHead>
          <TableHead className="text-right">Total Credit</TableHead>
          <TableHead className="text-right">Closing Balance</TableHead>
          <TableHead className="text-right">Txns (C/D)</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map((entry) => (
          <TableRow key={entry.bentoLedgerId}>
            <TableCell className="font-medium">{entry.bentoLedgerId}</TableCell>
            <TableCell>{entry.userId}</TableCell>
            <TableCell>{entry.userName}</TableCell>
            <TableCell className="max-w-[180px] truncate" title={entry.userEmail}>
              {entry.userEmail}
            </TableCell>
            <TableCell>{format(parseBackendTimestamp(entry.ledgerDate), "MMM d, yyyy")}</TableCell>
            <TableCell className="text-right font-mono tabular-nums">{formatCurrency(entry.openingBalance)}</TableCell>
            <TableCell className="text-right font-mono tabular-nums text-red-700 dark:text-red-400">
              {formatCurrency(entry.totalDebit)}
            </TableCell>
            <TableCell className="text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              {formatCurrency(entry.totalCredit)}
            </TableCell>
            <TableCell className="text-right font-mono tabular-nums">{formatCurrency(entry.closingBalance)}</TableCell>
            <TableCell className="text-right">
              <span className="inline-flex items-center gap-1">
                <Badge variant="outline" className="text-emerald-700 border-emerald-700 dark:text-emerald-400">
                  {entry.creditTransactionCount}
                </Badge>
                <span className="text-muted-foreground">/</span>
                <Badge variant="outline" className="text-red-700 border-red-700 dark:text-red-400">
                  {entry.debitTransactionCount}
                </Badge>
              </span>
            </TableCell>
            <TableCell className="text-right">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onViewSummary?.(entry)}
                    data-testid={`view-summary-btn-${entry.bentoLedgerId}`}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>View ledger summary</TooltipContent>
              </Tooltip>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);

export const LedgerTableSkeleton = () => (
  <div className="rounded-lg border overflow-hidden">
    <Table>
      <TableHeader>
        <TableRow>
          {Array.from({ length: 11 }).map((_, i) => (
            <TableHead key={i}>
              <Skeleton className="h-4 w-16" />
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 8 }).map((_, row) => (
          <TableRow key={row}>
            <TableCell>
              <Skeleton className="h-4 w-12" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-10" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-28" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-36" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-24" />
            </TableCell>
            <TableCell className="text-right">
              <Skeleton className="h-4 w-20 ml-auto" />
            </TableCell>
            <TableCell className="text-right">
              <Skeleton className="h-4 w-20 ml-auto" />
            </TableCell>
            <TableCell className="text-right">
              <Skeleton className="h-4 w-20 ml-auto" />
            </TableCell>
            <TableCell className="text-right">
              <Skeleton className="h-4 w-20 ml-auto" />
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Skeleton className="h-5 w-6 rounded" />
                <Skeleton className="h-5 w-6 rounded" />
              </div>
            </TableCell>
            <TableCell className="text-right">
              <Skeleton className="h-8 w-8 rounded-full ml-auto" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);
