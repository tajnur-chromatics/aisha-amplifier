"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { BulkActionBar } from "../bulk-action-bar";

interface SelectionHeaderProps {
  selectedCount: number;
  isAllSelected: boolean;
  onSelectAll: (checked: boolean) => void;
  onCancelSelection: () => void;
  onMarkAsDone: () => void;
  onDelete: () => void;
  isMarkingAsDone: boolean;
  isDeleting: boolean;
}

export function SelectionHeader({
  selectedCount,
  isAllSelected,
  onSelectAll,
  onCancelSelection,
  onMarkAsDone,
  onDelete,
  isMarkingAsDone,
  isDeleting,
}: SelectionHeaderProps) {
  return (
    <div className="lg:hidden p-4 border-b border-gray-200 dark:border-gray-700 rounded-t-xl">
      {/* Selection Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={onCancelSelection}
          >
            <X className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {selectedCount} Selected
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            checked={isAllSelected}
            onCheckedChange={(checked) => onSelectAll(checked === true)}
            id="select-all-header-mobile"
          />
          <label
            htmlFor="select-all-header-mobile"
            className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer"
          >
            Select All
          </label>
        </div>
      </div>

      {/* Bulk Action Bar */}
      <BulkActionBar
        selectedCount={selectedCount}
        onMarkAsDone={onMarkAsDone}
        onDelete={onDelete}
        isMarkingAsDone={isMarkingAsDone}
        isDeleting={isDeleting}
      />
    </div>
  );
}
