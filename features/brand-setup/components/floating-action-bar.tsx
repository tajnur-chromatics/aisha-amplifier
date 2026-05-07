import { Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { PageSelectionInfo } from "@/features/brand-setup/components/source-pill";
import { SourcePill } from "@/features/brand-setup/components/source-pill";
import { cn } from "@/lib/utils";

interface FloatingActionBarProps {
  selectedCount: number;
  hasSelectionPerPage: boolean;
  pageSelectionInfo: PageSelectionInfo[];
  isSubmitting: boolean;
  onScrollToPage: (key: string) => void;
  onContinue: () => void;
}

export function FloatingActionBar({
  selectedCount,
  hasSelectionPerPage,
  pageSelectionInfo,
  isSubmitting,
  onScrollToPage,
  onContinue,
}: FloatingActionBarProps) {
  const canContinue = hasSelectionPerPage && selectedCount > 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        className="fixed bottom-8 right-0 z-50 flex justify-center pointer-events-none px-4 transition-[left] duration-300 ease-in-out"
        style={{ left: "var(--fixed-left-offset, 0px)" }}
        data-testid="floating-action-bar"
      >
        <div
          className={cn(
            "bg-background/95 backdrop-blur-xl border shadow-2xl shadow-black/10 dark:shadow-black/30 pointer-events-auto max-w-lg w-full flex flex-col overflow-hidden",
            pageSelectionInfo.length >= 2 ? "rounded-2xl" : "rounded-full",
            canContinue ? "border-primary/30 ring-2 ring-primary/20" : "border-border ring-2 ring-border",
          )}
        >
          {/* Page selection indicators - shown above the action row when 2+ sources */}
          {pageSelectionInfo.length >= 2 && (
            <TooltipProvider delayDuration={200}>
              <div className="flex flex-wrap gap-2 px-4 pt-3 pb-2">
                {pageSelectionInfo.map((page) => (
                  <SourcePill
                    key={page.key}
                    page={page}
                    onClick={() => onScrollToPage(page.key)}
                    className="justify-center"
                  />
                ))}
              </div>
            </TooltipProvider>
          )}

          <div className={cn("flex items-center gap-4", pageSelectionInfo.length >= 2 ? "p-2 pt-0" : "p-2")}>
            <div className="flex-1 flex items-center px-4 gap-3">
              {selectedCount > 0 ? (
                <div className="bg-primary text-white font-bold text-sm w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-md">
                  <motion.span
                    key={selectedCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    {selectedCount}
                  </motion.span>
                </div>
              ) : (
                <div className="bg-muted text-muted-foreground font-bold text-sm w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                  0
                </div>
              )}
              <div className="flex flex-col">
                {canContinue ? (
                  <>
                    <span className="text-sm font-bold leading-tight">
                      {selectedCount === 1 ? "Post selected" : "Posts selected"}
                    </span>
                    <span className="text-xs text-muted-foreground leading-tight">Ready for AI analysis</span>
                  </>
                ) : (
                  <>
                    <span className="text-sm font-bold leading-tight">
                      {selectedCount === 0
                        ? "No posts selected"
                        : selectedCount === 1
                          ? "Post selected"
                          : "Posts selected"}
                    </span>
                    <span className="text-xs font-medium text-foreground/70 leading-tight">Select from each page</span>
                  </>
                )}
              </div>
            </div>

            {/* Single source indicator - inline */}
            {pageSelectionInfo.length === 1 && (
              <TooltipProvider delayDuration={200}>
                {pageSelectionInfo.map((page) => (
                  <SourcePill
                    key={page.key}
                    page={page}
                    onClick={() => onScrollToPage(page.key)}
                    className="shrink-0"
                  />
                ))}
              </TooltipProvider>
            )}

            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-flex">
                    <Button
                      onClick={onContinue}
                      disabled={isSubmitting || !canContinue}
                      size="lg"
                      className="rounded-full px-6 shadow-md hover:shadow-lg transition-all"
                      data-testid="continue-button"
                    >
                      Continue <Sparkles className="w-4 h-4" />
                    </Button>
                  </span>
                </TooltipTrigger>
                {!canContinue && (
                  <TooltipContent side="top" className="text-xs">
                    Select at least one post per source to continue
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
