"use client";

import { CloudUpload } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

import {
  ACCEPTED_AUDIO_TYPES,
  ACCEPTED_IMAGE_TYPES,
  ACCEPTED_TYPES,
  ACCEPTED_VIDEO_TYPES,
  getMediaTypeFromFile,
  type MediaType,
  validateFile,
} from "./utils";

interface UploadDropzoneProps {
  onFilesAdded: (files: Array<{ file: File; preview: string; mediaType: "image" | "video" | "audio" }>) => void;
  disabled?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
  /** Restrict accepted media to a single type. When omitted, all media types are accepted. */
  acceptedMediaType?: MediaType;
}

const TYPE_LABEL: Record<MediaType, string> = {
  image: "images",
  video: "video",
  audio: "audio",
};

const TYPE_MIMES: Record<MediaType, string[]> = {
  image: ACCEPTED_IMAGE_TYPES,
  video: ACCEPTED_VIDEO_TYPES,
  audio: ACCEPTED_AUDIO_TYPES,
};

export function UploadDropzone({
  onFilesAdded,
  disabled = false,
  maxFiles = 20,
  maxSizeMB = 100,
  acceptedMediaType,
}: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Convert prop-based MB limit to bytes once per render
  const maxSizeBytes = maxSizeMB * 1024 * 1024;

  const processFiles = useCallback(
    (fileList: FileList | File[]) => {
      const files = Array.from(fileList).slice(0, maxFiles);
      const validFiles: Array<{
        file: File;
        preview: string;
        mediaType: "image" | "video" | "audio";
      }> = [];
      const errors: string[] = [];

      for (const file of files) {
        const validation = validateFile(file, maxSizeBytes);
        if (validation.valid) {
          const mediaType = getMediaTypeFromFile(file);
          if (acceptedMediaType && mediaType !== acceptedMediaType) {
            errors.push(`${file.name}: Only ${TYPE_LABEL[acceptedMediaType]} allowed here`);
            continue;
          }
          validFiles.push({
            file,
            preview: URL.createObjectURL(file),
            mediaType,
          });
        } else if (validation.error) {
          errors.push(`${file.name}: ${validation.error}`);
        }
      }

      // Surface rejections to the user - silent drops leave users guessing why their file didn't appear
      if (errors.length > 0) {
        toast.error(errors.length === 1 ? errors[0] : `${errors.length} files rejected`, {
          description: errors.length > 1 ? errors.join("\n") : undefined,
        });
      }

      if (validFiles.length > 0) {
        onFilesAdded(validFiles);
      }
    },
    [maxFiles, maxSizeBytes, onFilesAdded, acceptedMediaType],
  );

  const acceptAttr = (acceptedMediaType ? TYPE_MIMES[acceptedMediaType] : ACCEPTED_TYPES).join(",");
  const helperLabel = acceptedMediaType ? TYPE_LABEL[acceptedMediaType] : "images, video, audio";

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (disabled) return;

      if (e.dataTransfer.files.length > 0) {
        processFiles(e.dataTransfer.files);
      }
    },
    [disabled, processFiles],
  );

  const handleClick = useCallback(() => {
    if (!disabled) {
      inputRef.current?.click();
    }
  }, [disabled]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        processFiles(e.target.files);
        // Reset input value to allow selecting the same file again
        e.target.value = "";
      }
    },
    [processFiles],
  );

  return (
    <motion.div
      animate={{
        scale: isDragOver ? [1, 1.01, 1] : 1,
      }}
      transition={isDragOver ? { repeat: Infinity, duration: 1.2, ease: "easeInOut" } : { duration: 0.2 }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      data-testid="upload-drop-zone"
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 transition-all duration-200",
        disabled
          ? "cursor-not-allowed opacity-50"
          : isDragOver
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/20 hover:border-muted-foreground/40 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]",
      )}
    >
      <div className={cn("rounded-full p-3 transition-colors", isDragOver ? "bg-primary/10" : "bg-muted")}>
        {isDragOver ? (
          <CloudUpload className="h-6 w-6 text-primary" />
        ) : (
          <CloudUpload className="h-6 w-6 text-muted-foreground" />
        )}
      </div>

      <div className="text-center">
        <p className="text-sm font-medium">{isDragOver ? "Drop files here" : "Drag & drop media"}</p>
        <p className="text-xs text-muted-foreground mt-1">
          or click to browse - {helperLabel} - max {maxFiles} files, {maxSizeMB}MB each
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={acceptAttr}
        className="hidden"
        onChange={handleInputChange}
        disabled={disabled}
      />
    </motion.div>
  );
}
