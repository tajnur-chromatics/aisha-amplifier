"use client";

import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  ReceiptText,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  CreditUsage,
  OPERATION_LABELS,
  PaginationHeader,
  TransactionType,
} from "@/features/billing/types/credit-usage-types";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/utils/format";

const MotionTableRow = motion.create(TableRow);

const formatTokens = (value: number) =>
  value >= 10_000
    ? Intl.NumberFormat("en-US", { notation: "compact" }).format(value)
    : Intl.NumberFormat("en-US").format(value);

const formatResponseTime = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

const TH_CLASS = "text-xs font-bold uppercase tracking-wider text-foreground/70";
const HEADER_ROW_CLASS = "border-b-2 bg-black/5 hover:bg-black/5 dark:bg-muted/30 dark:hover:bg-muted/30";

interface CreditUsageTableProps {
  data: CreditUsage[];
  pagination: PaginationHeader;
  isLoading: boolean;
  isFetching: boolean;
  hasActiveFilters: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onClearFilters: () => void;
}

function UsageTableHeader() {
  return (
    <TableHeader>
      <TableRow className={HEADER_ROW_CLASS}>
        <TableHead className={cn("pl-6", TH_CLASS)}>Operation</TableHead>
        <TableHead className={TH_CLASS}>Type</TableHead>
        <TableHead className={TH_CLASS}>Brand</TableHead>
        <TableHead className={TH_CLASS}>Status</TableHead>
        <TableHead className={cn("text-right", TH_CLASS)}>Tokens</TableHead>
        <TableHead className={cn("text-right", TH_CLASS)}>Credits</TableHead>
        <TableHead className={cn("pr-6 text-right", TH_CLASS)}>Time</TableHead>
      </TableRow>
    </TableHeader>
  );
}

function TableSkeleton({ rows }: { rows: number }) {
  return (
    <div className="min-h-[320px] overflow-x-auto" data-testid="credit-usage-table-skeleton">
      <Table>
        <UsageTableHeader />
        <TableBody>
          {Array.from({ length: rows }).map((_, i) => (
            <TableRow key={i}>
              <TableCell className="pl-6">
                <Skeleton className="h-4 w-28" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-14 rounded-md" />
              </TableCell>
              <TableCell>
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-16" />
              </TableCell>
              <TableCell className="text-right">
                <Skeleton className="ml-auto h-4 w-12" />
              </TableCell>
              <TableCell className="text-right">
                <Skeleton className="ml-auto h-4 w-14" />
              </TableCell>
              <TableCell className="pr-6 text-right">
                <Skeleton className="ml-auto h-3 w-10" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function TransactionBadge({ type }: { type: TransactionType }) {
  const isCredit = type === TransactionType.Credit;
  return (
    <Badge
      variant={isCredit ? "success" : "secondary"}
      className={cn(
        "text-xs font-medium",
        isCredit
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400"
          : "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400",
      )}
    >
      {isCredit ? "Credit" : "Debit"}
    </Badge>
  );
}

function StatusIndicator({ isSuccess, errorMessage }: { isSuccess: boolean; errorMessage: string | null }) {
  if (isSuccess) {
    return (
      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="h-4 w-4" />
        <span className="text-xs font-medium">Success</span>
      </span>
    );
  }

  const failedIndicator = (
    <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
      <XCircle className="h-4 w-4" />
      <span className="text-xs font-medium">Failed</span>
    </span>
  );

  if (!errorMessage) {
    return failedIndicator;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{failedIndicator}</TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs text-xs">
        {errorMessage}
      </TooltipContent>
    </Tooltip>
  );
}

const rowVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.03, duration: 0.3 },
  }),
};

export function CreditUsageTable({
  data,
  pagination,
  isLoading,
  isFetching,
  hasActiveFilters,
  onPageChange,
  onPageSizeChange,
  onClearFilters,
}: CreditUsageTableProps) {
  const { currentPage, totalPages, totalItems, itemsPerPage } = pagination;
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <Card className="relative overflow-hidden" data-testid="credit-usage-table">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
        <div className="flex items-center gap-2">
          <CardTitle className="text-lg font-semibold">Usage History</CardTitle>
          {isFetching && !isLoading && <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" />}
        </div>
        {totalItems > 0 && (
          <p className="text-muted-foreground text-sm">
            {formatTokens(startItem)}-{formatTokens(endItem)} of {formatTokens(totalItems)}
          </p>
        )}
      </CardHeader>

      <CardContent className="p-0">
        {isLoading ? (
          <TableSkeleton rows={itemsPerPage} />
        ) : data.length === 0 ? (
          <div className="p-6">
            <Empty className="min-h-[320px] py-12" data-testid="credit-usage-empty">
              <EmptyHeader>
                <EmptyMedia variant="icon">{hasActiveFilters ? <AlertCircle /> : <ReceiptText />}</EmptyMedia>
                <EmptyTitle>{hasActiveFilters ? "No matching results" : "No usage history"}</EmptyTitle>
                <EmptyDescription>
                  {hasActiveFilters
                    ? "Try adjusting your filters to find what you are looking for."
                    : "Your credit usage history will appear here once you start using AI features."}
                </EmptyDescription>
              </EmptyHeader>
              {hasActiveFilters && (
                <Button variant="outline" size="sm" onClick={onClearFilters} data-testid="empty-clear-filters">
                  Clear filters
                </Button>
              )}
            </Empty>
          </div>
        ) : (
          <TooltipProvider delayDuration={200}>
            <div className="overflow-x-auto">
              <Table>
                <UsageTableHeader />
                <TableBody>
                  <AnimatePresence mode="popLayout">
                    {data.map((row, i) => (
                      <MotionTableRow
                        key={row.creditUsageId}
                        custom={i}
                        initial="hidden"
                        animate="visible"
                        exit={{ opacity: 0 }}
                        variants={rowVariants}
                        className={cn(
                          "border-b transition-colors hover:bg-black/5 dark:hover:bg-muted/30",
                          isFetching && "opacity-60",
                        )}
                      >
                        <TableCell className="pl-6 font-medium">
                          {OPERATION_LABELS[row.operation] ?? "Unknown"}
                        </TableCell>
                        <TableCell>
                          <TransactionBadge type={row.transactionType} />
                        </TableCell>
                        <TableCell>
                          {row.brandName ? (
                            <div className="flex flex-col">
                              <span className="text-sm">{row.brandName}</span>
                              {row.pageName && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span className="text-muted-foreground cursor-default text-xs">{row.pageName}</span>
                                  </TooltipTrigger>
                                  <TooltipContent side="top" className="text-xs">
                                    <div className="space-y-1">
                                      <p>Brand: {row.brandName}</p>
                                      <p>Page: {row.pageName}</p>
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-xs">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <StatusIndicator isSuccess={row.isSuccess} errorMessage={row.errorMessage} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="cursor-default tabular-nums">{formatTokens(row.totalTokens)}</span>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="text-xs">
                              <div className="space-y-1">
                                <p>Input: {formatTokens(row.inputToken)}</p>
                                <p>Output: {formatTokens(row.outputToken)}</p>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                        <TableCell className="text-right">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span
                                className={cn(
                                  "cursor-default tabular-nums font-medium",
                                  row.transactionType === TransactionType.Credit
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-foreground",
                                )}
                              >
                                {row.transactionType === TransactionType.Credit ? "+" : "-"}
                                {formatNumber(row.totalCreditUsed)}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="text-xs">
                              <div className="space-y-1">
                                <p>Input: {formatNumber(row.inputCreditUsed)}</p>
                                <p>Output: {formatNumber(row.outputCreditUsed)}</p>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                        <TableCell className="pr-6 text-right">
                          <span className="text-muted-foreground text-xs tabular-nums">
                            {formatResponseTime(row.responseTimeMs)}
                          </span>
                        </TableCell>
                      </MotionTableRow>
                    ))}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 0 && (
              <div className="flex flex-col items-center justify-between gap-4 border-t px-6 py-4 sm:flex-row">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">Rows per page</span>
                  <Select value={itemsPerPage.toString()} onValueChange={(val) => onPageSizeChange(Number(val))}>
                    <SelectTrigger className="h-8 w-[70px]" data-testid="page-size-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[10, 20, 30, 50].map((size) => (
                        <SelectItem key={size} value={size.toString()}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-1">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        aria-label="First page"
                        onClick={() => onPageChange(1)}
                        disabled={currentPage <= 1}
                        data-testid="pagination-first"
                      >
                        <ChevronsLeft className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>First page</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        aria-label="Previous page"
                        onClick={() => onPageChange(currentPage - 1)}
                        disabled={currentPage <= 1}
                        data-testid="pagination-prev"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Previous page</TooltipContent>
                  </Tooltip>

                  <span className="text-muted-foreground mx-2 text-sm tabular-nums">
                    Page {currentPage} of {totalPages}
                  </span>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        aria-label="Next page"
                        onClick={() => onPageChange(currentPage + 1)}
                        disabled={currentPage >= totalPages}
                        data-testid="pagination-next"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Next page</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        aria-label="Last page"
                        onClick={() => onPageChange(totalPages)}
                        disabled={currentPage >= totalPages}
                        data-testid="pagination-last"
                      >
                        <ChevronsRight className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Last page</TooltipContent>
                  </Tooltip>
                </div>
              </div>
            )}
          </TooltipProvider>
        )}
      </CardContent>
    </Card>
  );
}
