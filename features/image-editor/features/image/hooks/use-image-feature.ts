/**
 * Image Feature Hook
 */

import { useEditor } from "../../../core/editor-context";
import type { ImageElement } from "../../../core/types";

export function useImageFeature() {
  const { elements, selection, actions } = useEditor();

  // Get selected image if any
  const selectedImageId = selection.type === 'image' ? selection.id : null;
  const selectedImage = selectedImageId
    ? elements.images.find(img => img.id === selectedImageId)
    : null;

  // Get base image (first image, usually "base-image")
  const baseImage = elements.images[0];

  const addImage = (image: ImageElement) => {
    actions.addImage(image);
  };

  const updateImage = (id: string, updates: Partial<ImageElement>) => {
    actions.updateImage(id, updates);
  };

  const deleteImage = (id: string) => {
    actions.deleteImage(id);
  };

  const selectImage = (id: string | null) => {
    actions.setSelection(id ? 'image' : null, id);
  };

  return {
    // All images
    images: elements.images,

    // Selected image
    selectedImage,
    selectedImageId,

    // Base image (backward compatibility)
    baseImage,
    imageUrl: baseImage?.url || '',
    imagePosition: baseImage ? { x: baseImage.x, y: baseImage.y } : { x: 0, y: 0 },
    imageVisible: baseImage?.visible ?? true,
    imageZIndex: baseImage?.zIndex ?? 0,

    // Actions
    addImage,
    updateImage,
    deleteImage,
    selectImage,
  };
}
