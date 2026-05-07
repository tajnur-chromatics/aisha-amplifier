"use client";

import { ArrowLeft, CalendarClock, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProductWorkbench } from "@/features/product-workbench/types";
import { cn } from "@/lib/utils";

type WorkbenchTab = "assets" | "jobs" | "details";

interface WorkbenchDetailHeaderProps {
  workbench: ProductWorkbench;
  activeTab: WorkbenchTab;
  onTabChange: (tab: WorkbenchTab) => void;
}

export function WorkbenchDetailHeader({ workbench, activeTab, onTabChange }: WorkbenchDetailHeaderProps) {
  const { brandId, workbenchId } = useParams();
  const router = useRouter();

  const tabs: { id: WorkbenchTab; label: string }[] = [
    { id: "assets", label: "Assets" },
    { id: "jobs", label: "Generation Jobs" },
    { id: "details", label: "Workbench Details" },
  ];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div>
      {/* Back nav */}
      <Link href={`/brands/${brandId}/product-workbench/${workbenchId}`}>
        <Button
          variant="ghost"
          size="sm"
          className="mb-2 -ml-2 text-muted-foreground hover:text-foreground"
          data-testid="back-button"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Workbench
        </Button>
      </Link>

      {/* Title row: name + meta on left, action on right */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 mb-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight truncate">
            {workbench.name || "Untitled Workbench"}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            {workbench.description && <p className="text-sm text-muted-foreground">{workbench.description}</p>}
            {workbench.expiresAt && (
              <Badge variant="outline" className="text-xs text-muted-foreground gap-1 font-normal shrink-0">
                <CalendarClock className="h-3 w-3" />
                Expires {formatDate(workbench.expiresAt)}
              </Badge>
            )}
          </div>
        </div>

        <Button
          size="sm"
          onClick={() => router.push(`/brands/${brandId}/product-workbench/${workbenchId}`)}
          data-testid="generate-content-btn"
          className="shrink-0 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Generate Content
        </Button>
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label="Workbench tabs" className="flex gap-1 border-b border-border overflow-x-auto">
        <AnimatePresence>
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              role="tab"
              id={`tab-${id}`}
              aria-selected={activeTab === id}
              aria-controls={`tabpanel-${id}`}
              data-testid={`tab-${id}`}
              onClick={() => onTabChange(id)}
              className={cn(
                "px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors relative cursor-pointer whitespace-nowrap",
                activeTab === id ? "text-foreground" : "text-muted-foreground hover:text-foreground/80",
              )}
            >
              {label}
              {activeTab === id && (
                <motion.span
                  layoutId="workbench-tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground rounded-full"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
            </button>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
