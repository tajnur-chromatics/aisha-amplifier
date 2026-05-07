"use client";

import { CalendarClock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ProductWorkbench } from "@/features/product-workbench/types";
import { parseExpiry } from "@/features/product-workbench/utils/parse-expiry";
import { cn } from "@/lib/utils";

interface WorkbenchTableProps {
  workbenches: ProductWorkbench[];
  brandId: number;
}

export function WorkbenchTable({ workbenches, brandId }: WorkbenchTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl">
      <Table data-testid="product-workbench-table" className="min-w-[640px]">
        <TableHeader className="bg-white dark:bg-white/10">
          <TableRow>
            <TableHead className="w-[260px]">Name</TableHead>
            <TableHead>Description</TableHead>
            <TableHead className="w-[160px]">Expires</TableHead>
            <TableHead className="w-[100px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <AnimatePresence initial={false}>
            {workbenches.map((workbench) => {
              const hubHref = `/brands/${brandId}/product-workbench/${workbench.productWorkbenchId}`;
              const expiry = parseExpiry(workbench.expiresAt);

              return (
                <motion.tr
                  key={workbench.productWorkbenchId}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                  data-testid={`workbench-row-${workbench.productWorkbenchId}`}
                >
                  <TableCell className="font-medium">
                    <Link
                      href={hubHref}
                      className="truncate max-w-[240px] block hover:underline underline-offset-4"
                      title={workbench.name ?? undefined}
                    >
                      {workbench.name || "Untitled Workbench"}
                    </Link>
                  </TableCell>

                  <TableCell>
                    <span
                      className={cn(
                        "text-sm line-clamp-1",
                        workbench.description ? "text-foreground" : "text-muted-foreground/60 italic",
                      )}
                    >
                      {workbench.description || "No description"}
                    </span>
                  </TableCell>

                  <TableCell>
                    <span
                      className={cn(
                        "flex items-center gap-1.5 text-xs font-medium tabular-nums",
                        expiry?.isSoon ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
                      )}
                      data-testid={`workbench-expiry-${workbench.productWorkbenchId}`}
                    >
                      <CalendarClock className="h-3.5 w-3.5 shrink-0" />
                      {expiry ? expiry.label : "No expiry"}
                    </span>
                  </TableCell>

                  <TableCell className="text-right">
                    <Button
                      asChild
                      variant="secondary"
                      size="sm"
                      data-testid={`view-workbench-${workbench.productWorkbenchId}`}
                    >
                      <Link href={hubHref}>View</Link>
                    </Button>
                  </TableCell>
                </motion.tr>
              );
            })}
          </AnimatePresence>
        </TableBody>
      </Table>
    </div>
  );
}
