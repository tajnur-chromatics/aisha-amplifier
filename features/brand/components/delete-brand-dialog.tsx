"use client";

import { Loader2, TriangleAlert } from "lucide-react";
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
import { useDeleteBrand } from "@/features/brand/hooks";
import type { Brand } from "@/features/brand/types";
import { useState } from "react";

interface DeleteBrandDialogProps {
  brand: Brand | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteBrandDialog({
  brand,
  open,
  onOpenChange,
}: DeleteBrandDialogProps) {
  const [hasError, setHasError] = useState(false);
  const deleteBrand = useDeleteBrand();

  const handleDelete = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!brand) return;

    try {
      await deleteBrand.mutateAsync(brand.brandId, {
        onSuccess: () => {
          onOpenChange(false);
        },
      });
    } catch {
      setHasError(true);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    setHasError(false);
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="border-destructive/20">
        <AlertDialogHeader>
          <div className="mx-auto mb-2 p-3 rounded-full bg-destructive/10">
            <TriangleAlert className="w-6 h-6 text-destructive" />
          </div>
          <AlertDialogTitle className="text-center">Delete Brand?</AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-foreground">
              {brand?.name}
            </span>
            ? This action cannot be undone. All associated data, connected pages,
            and preferences will be permanently removed.
          </AlertDialogDescription>
          {hasError && !deleteBrand.isLoading && (
            <p className="text-center py-2 text-destructive">
              Something went wrong! Please try again later.
            </p>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter className="sm:flex-row sm:justify-center gap-2">
          <AlertDialogCancel
            className="sm:flex-1 transition-all duration-200 hover:scale-[1.02]"
            disabled={deleteBrand.isLoading}
            onClick={handleCancel}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={deleteBrand.isLoading}
            className="sm:flex-1 bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-all duration-200 hover:scale-[1.02] shadow-md hover:shadow-lg disabled:scale-100"
          >
            {deleteBrand.isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete Brand"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
