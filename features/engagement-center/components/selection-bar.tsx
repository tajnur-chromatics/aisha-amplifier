"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { BulkActionBar } from "@/features/engagement-center/components/bulk-action-bar";

interface SelectionBarProps {
  isAllSelected: boolean;
  isMarkingAsDone: boolean;
  isDeleting: boolean;
  selectedCount: number;
  onCancelSelection: () => void;
  onSelectAll: (checked: boolean) => void;
  onMarkAsDone: () => void;
  onDelete: () => void;
}

export function SelectionBar({
  isAllSelected,
  isMarkingAsDone,
  isDeleting,
  selectedCount,
  onCancelSelection,
  onSelectAll,
  onMarkAsDone,
  onDelete,
}: SelectionBarProps) {
  return (
    <div className="hidden lg:flex items-center justify-between px-6 py-3 bg-white/90 dark:bg-gray-900/90 border-b border-gray-200 dark:border-gray-700 rounded-t-xl">
      {/* Left: Cancel, Selected Count */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full"
          onClick={onCancelSelection}
          title="Cancel selection"
        >
          <X className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium">
          {selectedCount} Item
          {selectedCount > 1 ? "s" : ""} Selected
        </span>
      </div>

      {/* Right: Actions and Select All */}
      <div className="flex items-center gap-4">
        <BulkActionBar
          selectedCount={selectedCount}
          onMarkAsDone={onMarkAsDone}
          onDelete={onDelete}
          isMarkingAsDone={isMarkingAsDone}
          isDeleting={isDeleting}
        />
        <div className="flex items-center gap-2 pl-4 border-l border-gray-200 dark:border-gray-700">
          <Checkbox
            checked={isAllSelected}
            onCheckedChange={(checked) => onSelectAll(checked === true)}
            id="desktop-select-all"
          />
          <label
            htmlFor="desktop-select-all"
            className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer"
          >
            Select All
          </label>
        </div>
      </div>
    </div>
  );
}
