"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ImageIcon } from "lucide-react";
import { ImageUploadSheet } from "./image-upload-sheet";
import { useImageFeature } from "@/features/image-editor/features/image/hooks/use-image-feature";
import { useEditor } from "@/features/image-editor/core/editor-context";
import type { ImageElement } from "@/features/image-editor/core/types";

export function ImageToolButton() {
  const [showSheet, setShowSheet] = useState(false);
  const { addImage } = useImageFeature();
  const { elements, counters, canvas, actions } = useEditor();

  const handleImageAdded = (imageUrl: string) => {
    const imageCount = elements.images.length;

    // Calculate centered position (will be adjusted when image loads)
    const baseX = canvas.width / 2;
    const baseY = canvas.height / 2;

    // Offset each new image by 50px to avoid complete overlap
    const offset = imageCount * 50;

    // Calculate highest zIndex among all images
    const maxZIndex = Math.max(...elements.images.map((i) => i.zIndex), 0);

    const newImageId = `image-${counters.image + 1}`;
    const newImage: ImageElement = {
      id: newImageId,
      url: imageUrl,
      x: baseX + offset,
      y: baseY + offset,
      width: 100, // Placeholder - will be updated when image loads
      height: 100, // Placeholder - will be updated when image loads
      visible: true,
      zIndex: maxZIndex + 1,
      name: `Image ${counters.image + 1}`,
    };

    addImage(newImage);
    actions.saveState();

    // Auto-select the newly added image
    actions.setSelection('image', newImageId);
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="w-14 h-14 flex flex-col gap-1"
        onClick={() => setShowSheet(true)}
      >
        <ImageIcon className="h-5 w-5" />
        <span className="text-xs">Image</span>
      </Button>

      <ImageUploadSheet
        open={showSheet}
        onOpenChange={setShowSheet}
        onImageAdded={handleImageAdded}
      />
    </>
  );
}
