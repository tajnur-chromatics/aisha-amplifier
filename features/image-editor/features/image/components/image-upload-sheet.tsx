"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ImageUploadForm } from "./image-upload-form";

interface ImageUploadSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImageAdded: (imageUrl: string) => void;
}

export function ImageUploadSheet({
  open,
  onOpenChange,
  onImageAdded,
}: ImageUploadSheetProps) {
  const handleImageAdded = (imageUrl: string) => {
    onImageAdded(imageUrl);
    onOpenChange(false);
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:max-w-lg overflow-y-auto p-6">
        <SheetHeader className="mb-6">
          <SheetTitle>Add Image</SheetTitle>
          <SheetDescription>
            Upload an image file or paste an image URL to add it to your canvas
          </SheetDescription>
        </SheetHeader>

        <ImageUploadForm
          onImageAdded={handleImageAdded}
          onCancel={handleCancel}
        />
      </SheetContent>
    </Sheet>
  );
}
