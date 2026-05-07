"use client";

import { PanelRight, PanelRightClose } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WorkbenchPanelToggleProps {
  open: boolean;
  onToggle: () => void;
}

/**
 * Slim right-panel collapse toggle, visible only at lg+. md and below render
 * the controls inline below the drop-zones.
 */
export function WorkbenchPanelToggle({ open, onToggle }: WorkbenchPanelToggleProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onToggle}
      data-testid="workbench-panel-toggle"
      aria-label={open ? "Collapse settings panel" : "Expand settings panel"}
      aria-expanded={open}
      className="hidden lg:inline-flex h-8 w-8 text-muted-foreground hover:text-foreground"
    >
      {open ? <PanelRightClose className="h-4 w-4" /> : <PanelRight className="h-4 w-4" />}
    </Button>
  );
}
