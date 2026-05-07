"use client";

import React from "react";
import { useDropzone } from "react-dropzone";
import { cn } from "@/lib/utils";
import { UploadPlaceholder } from "./upload-placeholder";
import { UploadProgress } from "./upload-progress";
import { VideoPreview } from "./video-preview";
import { createFilePreview, simulateUpload } from "./utils";

export interface VideoUploaderProps {
  value?: File;
  onChange: (file?: File) => void;
  className?: string;
  disabled?: boolean;
  maxSizeMB?: number;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({
  value,
  onChange,
  className,
  disabled = false,
  maxSizeMB = 500,
}) => {
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);

  // Create and cleanup preview URL
  React.useEffect(() => {
    return createFilePreview(value, setPreviewUrl);
  }, [value]);

  // Handle file drop
  const onDrop = React.useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles && acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        onChange(file);

        // Simulate upload
        simulateUpload({
          setIsUploading,
          setUploadProgress,
        });
      }
    },
    [onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "video/*": [] },
    multiple: false,
    disabled,
    maxSize: maxSizeMB * 1024 * 1024,
  });

  const handleRemoveVideo = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onChange(undefined);
    setPreviewUrl(null);
    setIsUploading(false);
    setUploadProgress(0);
  };

  // Determine content to render based on state
  const renderContent = () => {
    if (previewUrl && value) {
      return (
        <VideoPreview
          file={value}
          previewUrl={previewUrl}
          onRemove={handleRemoveVideo}
        />
      );
    }

    if (isUploading) {
      return <UploadProgress progress={uploadProgress} />;
    }

    return <UploadPlaceholder isDragActive={isDragActive} />;
  };

  return (
    <div
      {...getRootProps()}
      className={cn(
        "border-2 border-dashed border-muted-foreground/50 rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors",
        isDragActive && "border-primary bg-primary/10",
        previewUrl && "p-4",
        disabled && "opacity-60 pointer-events-none",
        className
      )}
      data-testid="video-uploader"
      aria-disabled={disabled}
    >
      <input {...getInputProps()} data-testid="video-input" />
      {renderContent()}
    </div>
  );
};

export default VideoUploader;
