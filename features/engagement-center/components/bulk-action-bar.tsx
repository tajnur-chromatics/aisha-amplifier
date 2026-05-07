"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { CheckCheck, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";

interface BulkActionBarProps {
  selectedCount: number;
  onMarkAsDone: () => void;
  onDelete: () => void;
  isMarkingAsDone?: boolean;
  isDeleting?: boolean;
}

export function BulkActionBar({
  selectedCount,
  onMarkAsDone,
  onDelete,
  isMarkingAsDone = false,
  isDeleting = false,
}: BulkActionBarProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const isProcessing = isMarkingAsDone || isDeleting;

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = () => {
    setShowDeleteConfirm(false);
    onDelete();
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {/* Mark as Done */}
        <Button
          variant="ghost"
          size="sm"
          className="h-9 lg:h-10 gap-2 rounded-full px-3 lg:px-4 bg-white/40 dark:bg-white/10 text-sm font-medium"
          onClick={onMarkAsDone}
          disabled={isProcessing || selectedCount === 0}
          title="Mark as Done"
        >
          {isMarkingAsDone ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCheck className="h-4 w-4" />
          )}
          <span>Mark as Done</span>
        </Button>

        {/* Delete */}
        <Button
          variant="ghost"
          size="sm"
          className="h-9 lg:h-10 gap-2 rounded-full px-3 lg:px-4 bg-white/40 dark:bg-white/10 text-red-600 dark:text-red-500 text-sm font-medium"
          onClick={handleDeleteClick}
          disabled={isProcessing || selectedCount === 0}
          title="Delete Replies"
        >
          {isDeleting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
          <span>Delete Replies</span>
        </Button>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent className="max-w-[90vw] sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Replies</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete AI-generated replies for{" "}
              {selectedCount} selected comment{selectedCount > 1 ? "s" : ""}?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
            <AlertDialogCancel className="mt-0">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
