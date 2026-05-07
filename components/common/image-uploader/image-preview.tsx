"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Edit3, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImagePreviewProps {
  src: string;
  onEdit: () => void;
  onDelete: () => void;
  isLoading?: boolean;
  alt?: string;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({
  src,
  onEdit,
  onDelete,
  isLoading = false,
  alt = "Preview",
}) => {
  const [isImageLoading, setIsImageLoading] = useState(false);
  const isDataUrl = src?.startsWith("data:");

  return (
    <div className="flex justify-center">
      <div className="relative w-64 h-64">
        {/* Loading state for new file uploads */}
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center border-2 border-gray-200 rounded-lg bg-card">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        ) : isDataUrl ? (
          /* Preview for locally selected files (data URLs) */
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            className="w-full h-full object-cover rounded-lg border border-gray-200"
          />
        ) : (
          /* Next.js Image for Cloudinary URLs */
          <div className="relative w-full h-full">
            {isImageLoading && (
              <div className="absolute inset-0 flex items-center justify-center border-2 border-gray-200 rounded-lg bg-card z-10">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              </div>
            )}
            <Image
              src={src}
              alt={alt}
              fill
              sizes="256px"
              className="object-cover rounded-lg border border-gray-200"
              onLoadingComplete={() => setIsImageLoading(false)}
              onLoadStart={() => setIsImageLoading(true)}
              priority
            />
          </div>
        )}

        {/* Edit and Delete Buttons - Show only when not loading */}
        {!isLoading && !isImageLoading && (
          <div className="absolute top-2 right-2 flex space-x-1">
            <Button
              type="button"
              variant="info"
              size="icon"
              onClick={onEdit}
              title="Edit Image"
              className="w-8 h-8 rounded-full shadow-sm "
            >
              <Edit3 className="h-3 w-3 text-white" />
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="icon"
              onClick={onDelete}
              title="Delete Image"
              className="w-8 h-8 rounded-full bg-red-600/90 dark:bg-red-500 shadow-sm"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
