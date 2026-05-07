"use client";

import { useState, useEffect, useRef } from "react";
import { Image as KonvaImage, Transformer } from "react-konva";
import Konva from "konva";
import type { ImageElement } from "../../core/types";

interface ImageRendererProps {
  imageElements: ImageElement[];
  selectedImageId: string | null;
  canvasWidth: number;
  canvasHeight: number;
  isDrawingMode: boolean;
  onImageSelect: (id: string | null) => void;
  onImageUpdate: (id: string, updates: Partial<ImageElement>) => void;
}

interface SingleImageProps {
  imageElement: ImageElement;
  isSelected: boolean;
  canvasWidth: number;
  canvasHeight: number;
  isDrawingMode: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<ImageElement>) => void;
}

function SingleImage({
  imageElement,
  isSelected,
  canvasWidth,
  canvasHeight,
  isDrawingMode,
  onSelect,
  onUpdate,
}: SingleImageProps) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [initialPositionSet, setInitialPositionSet] = useState(false);

  const imageRef = useRef<Konva.Image>(null);
  const transformerRef = useRef<Konva.Transformer>(null);

  // Attach transformer when selected - use a separate effect that runs after render
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isSelected && transformerRef.current && imageRef.current) {
        transformerRef.current.nodes([imageRef.current]);
        transformerRef.current.getLayer()?.batchDraw();
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [isSelected, image, imageElement.id]); // Re-run when image loads

  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      setImage(img);

      // Calculate dimensions to fit and center the image
      const imgWidth = img.width;
      const imgHeight = img.height;
      const imgAspect = imgWidth / imgHeight;

      let newWidth: number;
      let newHeight: number;

      // Different sizing for base-image vs uploaded images
      if (imageElement.id === "base-image") {
        // Base image: cover the entire canvas
        const canvasAspect = canvasWidth / canvasHeight;

        if (imgAspect > canvasAspect) {
          // Image is wider
          newWidth = canvasHeight * imgAspect;
          newHeight = canvasHeight;
        } else {
          // Image is taller
          newWidth = canvasWidth;
          newHeight = canvasWidth / imgAspect;
        }
      } else {
        // Uploaded images: scale to 70% of canvas max dimension while maintaining aspect ratio
        const maxCanvasDimension = Math.max(canvasWidth, canvasHeight);
        const targetMaxSize = maxCanvasDimension * 0.7;

        // Fit within 70% of canvas
        if (imgWidth > imgHeight) {
          // Width is larger
          newWidth = Math.min(imgWidth, targetMaxSize);
          newHeight = newWidth / imgAspect;
        } else {
          // Height is larger or equal
          newHeight = Math.min(imgHeight, targetMaxSize);
          newWidth = newHeight * imgAspect;
        }
      }

      // Set initial position and dimensions if not already set
      // Check if this is truly a new image (placeholder dimensions) vs a saved image
      const hasPlaceholderDimensions = imageElement.width === 100 && imageElement.height === 100;

      if (!initialPositionSet && hasPlaceholderDimensions) {
        if (imageElement.id === "base-image") {
          // Base image: center it
          const x = (canvasWidth - newWidth) / 2;
          const y = (canvasHeight - newHeight) / 2;
          onUpdate({ x, y, width: newWidth, height: newHeight });
        } else {
          // Uploaded images: center them too (imageElement.x/y are already centered from ImageToolButton)
          // Just adjust the position to account for actual image size
          const x = imageElement.x - newWidth / 2;
          const y = imageElement.y - newHeight / 2;
          onUpdate({ x, y, width: newWidth, height: newHeight });
        }
        setInitialPositionSet(true);
      } else if (!initialPositionSet) {
        // Image already has proper dimensions from saved state, just mark as set
        setInitialPositionSet(true);
      }
    };

    img.onerror = () => {
      console.error("Failed to load image:", imageElement.url);
    };

    img.src = imageElement.url;

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [
    imageElement.url,
    imageElement.id,
    imageElement.x,
    imageElement.y,
    imageElement.width,
    imageElement.height,
    canvasWidth,
    canvasHeight,
    onUpdate,
    initialPositionSet,
  ]);

  const handleTransformEnd = () => {
    const node = imageRef.current;
    if (node) {
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();

      // Reset scale
      node.scaleX(1);
      node.scaleY(1);

      onUpdate({
        x: node.x(),
        y: node.y(),
        width: Math.max(10, node.width() * Math.abs(scaleX)),
        height: Math.max(10, node.height() * Math.abs(scaleY)),
        rotation: node.rotation(),
      });
    }
  };

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    onUpdate({
      x: e.target.x(),
      y: e.target.y(),
    });
  };

  // Don't render if not visible
  if (!imageElement.visible) {
    return null;
  }

  // Build filters array
  const filtersArray: typeof Konva.Filters[keyof typeof Konva.Filters][] = [];

  if (imageElement.filters?.brightness !== undefined && imageElement.filters.brightness !== 0) {
    filtersArray.push(Konva.Filters.Brighten);
  }
  if (imageElement.filters?.contrast !== undefined && imageElement.filters.contrast !== 0) {
    filtersArray.push(Konva.Filters.Contrast);
  }
  if (imageElement.filters?.blur) {
    filtersArray.push(Konva.Filters.Blur);
  }
  if (imageElement.filters?.grayscale) {
    filtersArray.push(Konva.Filters.Grayscale);
  }

  // If image not loaded yet, don't render anything (prevents refs from being set too early)
  if (!image) {
    return null;
  }

  return (
    <>
      <KonvaImage
        ref={imageRef}
        image={image}
        x={imageElement.x}
        y={imageElement.y}
        width={imageElement.width}
        height={imageElement.height}
        rotation={imageElement.rotation || 0}
        scaleX={imageElement.scaleX || 1}
        scaleY={imageElement.scaleY || 1}
        opacity={imageElement.opacity !== undefined ? imageElement.opacity : 1}
        filters={filtersArray.length > 0 ? filtersArray : undefined}
        brightness={imageElement.filters?.brightness}
        contrast={imageElement.filters?.contrast}
        blurRadius={imageElement.filters?.blur}
        draggable={!isDrawingMode}
        listening={true}
        onClick={(e) => {
          e.cancelBubble = true;
          onSelect();
        }}
        onTap={(e) => {
          e.cancelBubble = true;
          onSelect();
        }}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransformEnd}
      />
      {isSelected && (
        <Transformer
          ref={transformerRef}
          rotateEnabled={true}
          enabledAnchors={[
            "top-left",
            "top-center",
            "top-right",
            "middle-right",
            "middle-left",
            "bottom-left",
            "bottom-center",
            "bottom-right",
          ]}
          boundBoxFunc={(oldBox, newBox) => {
            // Minimum size 10x10
            if (newBox.width < 10 || newBox.height < 10) {
              return oldBox;
            }
            return newBox;
          }}
        />
      )}
    </>
  );
}

export function ImageRenderer({
  imageElements,
  selectedImageId,
  canvasWidth,
  canvasHeight,
  isDrawingMode,
  onImageSelect,
  onImageUpdate,
}: ImageRendererProps) {
  return (
    <>
      {imageElements.map((imageElement) => (
        <SingleImage
          key={imageElement.id}
          imageElement={imageElement}
          isSelected={selectedImageId === imageElement.id}
          canvasWidth={canvasWidth}
          canvasHeight={canvasHeight}
          isDrawingMode={isDrawingMode}
          onSelect={() => onImageSelect(imageElement.id)}
          onUpdate={(updates) => onImageUpdate(imageElement.id, updates)}
        />
      ))}
    </>
  );
}
