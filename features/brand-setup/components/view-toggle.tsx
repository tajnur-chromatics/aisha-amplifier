import { Grid3X3, List } from "lucide-react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

export type ViewMode = "grid" | "list";

interface ViewToggleProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

const views: { mode: ViewMode; icon: typeof Grid3X3; label: string }[] = [
  { mode: "grid", icon: Grid3X3, label: "Grid view" },
  { mode: "list", icon: List, label: "List view" },
];

export function ViewToggle({ viewMode, onViewModeChange }: ViewToggleProps) {
  return (
    <div
      className="relative flex items-center gap-0.5 p-1 rounded-lg bg-muted/60 border border-border/60"
      role="radiogroup"
      aria-label="View mode"
    >
      {views.map(({ mode, icon: Icon, label }) => {
        const isActive = viewMode === mode;
        return (
          <button
            key={mode}
            role="radio"
            aria-checked={isActive}
            aria-label={label}
            onClick={() => onViewModeChange(mode)}
            className={cn(
              "relative z-10 flex items-center justify-center w-8 h-8 rounded-md transition-colors duration-200 cursor-pointer",
              isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground/70",
            )}
            data-testid={`view-toggle-${mode}`}
          >
            {isActive && (
              <motion.div
                layoutId="view-toggle-active"
                className="absolute inset-0 rounded-md bg-background shadow-sm border border-border/80"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <Icon className="relative z-10 w-4 h-4" />
          </button>
        );
      })}
    </div>
  );
}
