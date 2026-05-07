"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { WeeklyPlanView } from "@/features/ai-content-planning/components/weekly-plan-view";

interface AiPlanningSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: number;
}

export function AiPlanningSidebar({ open, onOpenChange, brandId }: AiPlanningSidebarProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full max-w-[100vw] overflow-hidden p-0 gap-0 min-w-100 sm:w-[40vw] sm:max-w-[800px]"
        data-testid="ai-planning-sidebar"
      >
        <SheetHeader className="sticky top-0 z-10 border-b border-border bg-background/95 px-5 py-4 backdrop-blur">
          <div className="flex items-center justify-between gap-2">
            <SheetTitle>AI Content Plan</SheetTitle>
            <Button variant="outline" onClick={() => onOpenChange(false)} className="h-6 w-6">
              <X size={2} />
            </Button>
          </div>
          <SheetDescription>Manage your weekly content generation plan across platforms.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-3 pb-6 pt-4 sm:px-4">
          <WeeklyPlanView brandId={brandId} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
