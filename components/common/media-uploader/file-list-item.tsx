"use client";

import { CheckCircle2, FileVideo, Loader2, Music, X } from "lucide-react";
import { motion } from "motion/react";

import { formatFileSize } from "./utils";

export interface FileListItemProps {
  id: string;
  file?: File;
  url?: string;
  preview: string;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
  mediaType: "image" | "video" | "audio";
  onRemove: (id: string) => void;
  disabled?: boolean;
}

export function FileListItem({
  id,
  file,
  preview,
  status,
  error,
  mediaType,
  onRemove,
  disabled = false,
}: FileListItemProps) {
  const isUploading = status === "uploading";
  const isDone = status === "done";
  const hasError = status === "error";

  const fileName = file?.name || "External URL";
  const fileSize = file ? formatFileSize(file.size) : null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
      className="flex items-center gap-3 rounded-lg bg-black/[0.02] dark:bg-white/[0.03] border border-white/10 px-3 py-2"
    >
      {/* Thumbnail */}
      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md bg-muted">
        {mediaType === "video" ? (
          <div className="flex h-full w-full items-center justify-center">
            <FileVideo className="h-5 w-5 text-muted-foreground" />
          </div>
        ) : mediaType === "audio" ? (
          <div className="flex h-full w-full items-center justify-center">
            <Music className="h-5 w-5 text-muted-foreground" />
          </div>
        ) : (
          // Use plain <img> instead of next/image:
          // - Blob URLs are local and cannot use next/image
          // - External URLs (e.g. pasted by user) are not in next.config remotePatterns
          // - Even Cloudinary URLs may not be whitelisted for optimization
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt={fileName} className="h-full w-full object-cover" />
        )}
      </div>

      {/* File info */}
      <div className="min-w-0 flex-1 space-y-1">
        <p className="truncate text-sm">{fileName}</p>
        {fileSize && <p className="text-xs text-muted-foreground">{fileSize}</p>}
        {hasError && error && <p className="text-xs text-destructive">{error}</p>}
      </div>

      {/* Status indicator */}
      {isUploading && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />}
      {isDone && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
      {hasError && !isUploading && <span className="text-xs text-destructive shrink-0">Failed</span>}

      {/* Remove button */}
      {!isUploading && !disabled && (
        <button
          onClick={() => onRemove(id)}
          className="shrink-0 rounded-full p-0.5 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          aria-label={`Remove ${fileName}`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </motion.div>
  );
}
