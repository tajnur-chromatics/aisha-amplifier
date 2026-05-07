/* eslint-disable @next/next/no-img-element */
"use client";
import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { X, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImageData {
  src: string;
  alt?: string;
}

interface ImagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: ImageData[];
  initialIndex?: number;
}

/**
 * Enhanced image preview modal with gallery navigation and download
 * WHY: Provides ChatGPT-style image viewing with navigation controls and download capability
 */
export function ImagePreviewModal({
  isOpen,
  onClose,
  images,
  initialIndex = 0,
}: ImagePreviewModalProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [imageError, setImageError] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Update current index when modal opens or initialIndex changes
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex);
      setImageError(false);
    }
  }, [isOpen, initialIndex]);

  const handleClose = useCallback(() => {
    setImageError(false);
    setCurrentIndex(0);
    onClose();
  }, [onClose]);

  // Navigation functions
  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
    setImageError(false);
  }, [images.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
    setImageError(false);
  }, [images.length]);

  // Navigate to specific image via thumbnail click
  const goToImage = useCallback(
    (index: number) => {
      if (index >= 0 && index < images.length) {
        setCurrentIndex(index);
        setImageError(false);
      }
    },
    [images.length]
  );

  // Download current image
  const handleDownload = useCallback(async () => {
    const currentImage = images[currentIndex];
    if (!currentImage || isDownloading) return;

    setIsDownloading(true);
    try {
      const timestamp = new Date().getTime();
      const extension =
        currentImage.src.split(".").pop()?.split("?")[0] || "jpg";
      const filename = `image_${currentIndex + 1}_${timestamp}.${extension}`;

      try {
        // Try fetch method first
        const response = await fetch(currentImage.src);
        if (!response.ok) throw new Error("Fetch failed");

        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      } catch (fetchError) {
        // Fallback for CORS issues
        console.warn("Fetch failed, using fallback:", fetchError);
        const link = document.createElement("a");
        link.href = currentImage.src;
        link.download = filename;
        link.target = "_blank";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error("Failed to download image:", error);
      alert(
        "Failed to download image. The image will open in a new tab instead."
      );
      window.open(currentImage.src, "_blank");
    } finally {
      setIsDownloading(false);
    }
  }, [currentIndex, images, isDownloading]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;

      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          goToPrevious();
          break;
        case "ArrowRight":
          event.preventDefault();
          goToNext();
          break;
        case "Escape":
          event.preventDefault();
          handleClose();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, goToPrevious, goToNext, handleClose]);

  // Get current image data
  const currentImage = images[currentIndex] || images[0];
  const hasMultipleImages = images.length > 1;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent
        hideClose={true}
        className="sm:max-w-screen w-screen h-screen p-0 bg-black/90 backdrop-blur-sm border-0 shadow-none m-0"
        data-testid="image-modal-content"
      >
        <div className="relative w-full h-full flex flex-col">
          {/* Top control bar */}
          <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4">
            {/* Image counter - left side */}
            {hasMultipleImages && (
              <div
                className="bg-black/60 text-white px-3 py-1.5 rounded text-sm font-medium"
                data-testid="image-counter"
              >
                {currentIndex + 1} / {images.length}
              </div>
            )}

            {/* Spacer for single image */}
            {!hasMultipleImages && <div />}

            {/* Action buttons - right side */}
            <div className="flex items-center gap-2">
              {/* Download button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownload}
                disabled={isDownloading || imageError}
                className="h-9 px-3 bg-black/60 hover:bg-black/80 text-white border-0 rounded"
                data-testid="image-modal-download"
              >
                <Download className="h-4 w-4 mr-2" />
                {isDownloading ? "Downloading..." : "Download"}
              </Button>

              {/* Close button */}
              <DialogClose asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 w-9 p-0 bg-black/60 hover:bg-black/80 text-white border-0 rounded"
                  data-testid="image-modal-close"
                >
                  <X className="h-4 w-4" />
                </Button>
              </DialogClose>
            </div>
          </div>

          {/* Navigation buttons - only show if multiple images */}
          {hasMultipleImages && (
            <>
              {/* Previous button */}
              <Button
                variant="ghost"
                size="sm"
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 h-12 w-12 p-0 bg-black/60 hover:bg-black/80 text-white border-0 rounded-full"
                onClick={goToPrevious}
                data-testid="image-nav-previous"
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>

              {/* Next button */}
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 h-12 w-12 p-0 bg-black/60 hover:bg-black/80 text-white border-0 rounded-full"
                onClick={goToNext}
                data-testid="image-nav-next"
              >
                <ChevronRight className="h-6 w-6" />
              </Button>
            </>
          )}

          {/* Main image container */}
          <div className="flex items-center justify-center flex-1 px-4 py-20">
            {imageError ? (
              <div className="flex items-center justify-center w-96 h-64 bg-muted/20 text-white rounded-lg">
                <div className="text-center">
                  <div className="text-lg">Image could not be loaded</div>
                  {currentImage?.alt && (
                    <div className="text-sm mt-2 opacity-70">
                      {currentImage.alt}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              currentImage && (
                <img
                  src={currentImage.src}
                  alt={currentImage.alt || `Image ${currentIndex + 1}`}
                  className="max-w-full max-h-full object-contain rounded-lg"
                  style={{
                    maxHeight: hasMultipleImages
                      ? "calc(100vh - 180px)"
                      : "calc(100vh - 160px)",
                  }}
                  onError={() => setImageError(true)}
                  loading="lazy"
                  data-testid="image-modal-preview"
                />
              )
            )}
          </div>

          {/* Bottom section with caption and thumbnails */}
          <div className="absolute bottom-0 left-0 right-0 z-10 pb-4">
            {/* Image caption */}
            {currentImage?.alt && !imageError && (
              <div className="text-white text-sm mb-3 text-center bg-black/60 rounded px-4 py-2 mx-auto w-fit max-w-[80%]">
                {currentImage.alt}
              </div>
            )}

            {/* Thumbnail navigation strip - only show if multiple images */}
            {hasMultipleImages && (
              <div className="flex justify-center px-4">
                <div className="flex gap-2 max-w-full overflow-x-auto p-2 bg-black/40 rounded-lg">
                  {images.map((image, index) => (
                    <button
                      key={`${image.src}-${index}`}
                      onClick={() => goToImage(index)}
                      className={`flex-shrink-0 relative overflow-hidden rounded transition-all duration-200 hover:scale-105 ${
                        index === currentIndex
                          ? "ring-2 ring-white ring-offset-2 ring-offset-black/40"
                          : "opacity-60 hover:opacity-100"
                      }`}
                      data-testid={`thumbnail-${index}`}
                    >
                      <img
                        src={image.src}
                        alt={image.alt || `Thumbnail ${index + 1}`}
                        className="w-16 h-16 object-cover"
                        loading="lazy"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = "none";
                        }}
                      />
                      {index === currentIndex && (
                        <div className="absolute inset-0 bg-white/20" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
