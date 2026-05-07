"use client";

import { CheckCircle2, CloudUpload, FileVideo, ImageIcon, Loader2, Music, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ACCEPTED_AUDIO_TYPES,
  ACCEPTED_IMAGE_TYPES,
  ACCEPTED_TYPES,
  ACCEPTED_VIDEO_TYPES,
  getMediaTypeFromFile,
  probeVideoDuration,
  stripExtension,
} from "@/components/common/media-uploader/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { cloudinaryService } from "@/services/cloudinary-service";

import { useBulkCreateAssets } from "../hooks/use-brand-assets";
import { AssetType, MediaType } from "../types";
import { cloudinaryResourceFor, formatBytes, previewFor, unionToMediaType } from "../utils/upload-helpers";

const MAX_FILE_SIZE = 100 * 1024 * 1024;
const MAX_FILE_COUNT = 30;
const MAX_VIDEO_DURATION_SECS = 15;

type RowStatus = "pending" | "uploading" | "done" | "error";

interface BulkRow {
  id: string;
  file: File;
  preview: string;
  mediaType: MediaType;
  title: string;
  fileSize: number;
  status: RowStatus;
  uploadedUrl?: string;
  error?: string;
}

interface BulkImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: number;
  collectionId?: number | null;
}

export function BulkImportDialog({ open, onOpenChange, brandId, collectionId }: BulkImportDialogProps) {
  const [rows, setRows] = useState<BulkRow[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const bulkCreate = useBulkCreateAssets(brandId);

  function reset() {
    rows.forEach((r) => {
      if (r.preview.startsWith("blob:")) URL.revokeObjectURL(r.preview);
    });
    setRows([]);
    setIsDragOver(false);
    setIsProcessing(false);
  }

  useEffect(() => {
    if (!open) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function addFiles(incoming: FileList | File[]) {
    const queue = Array.from(incoming);
    const remaining = MAX_FILE_COUNT - rows.length;
    if (remaining <= 0) {
      toast.error(`Maximum ${MAX_FILE_COUNT} files per import`);
      return;
    }

    const accepted: BulkRow[] = [];
    const rejected: string[] = [];

    for (const file of queue.slice(0, remaining)) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        rejected.push(`${file.name}: unsupported type`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        rejected.push(`${file.name}: exceeds 100MB`);
        continue;
      }

      const mediaType = unionToMediaType(getMediaTypeFromFile(file));

      if (mediaType === MediaType.Video) {
        const probeUrl = URL.createObjectURL(file);
        try {
          const duration = await probeVideoDuration(probeUrl);
          if (duration > MAX_VIDEO_DURATION_SECS) {
            rejected.push(`${file.name}: video ${duration.toFixed(1)}s exceeds ${MAX_VIDEO_DURATION_SECS}s cap`);
            continue;
          }
        } catch {
          rejected.push(`${file.name}: unreadable video metadata`);
          continue;
        } finally {
          URL.revokeObjectURL(probeUrl);
        }
      }

      accepted.push({
        id: crypto.randomUUID(),
        file,
        preview: previewFor(file, mediaType),
        mediaType,
        title: stripExtension(file.name) || "Untitled",
        fileSize: file.size,
        status: "pending",
      });
    }

    if (rejected.length > 0) {
      toast.error(rejected.length === 1 ? rejected[0] : `${rejected.length} files rejected`, {
        description: rejected.length > 1 ? rejected.join("\n") : undefined,
      });
    }

    if (accepted.length > 0) setRows((prev) => [...prev, ...accepted]);
  }

  function removeRow(id: string) {
    setRows((prev) => {
      const row = prev.find((r) => r.id === id);
      if (row?.preview.startsWith("blob:")) URL.revokeObjectURL(row.preview);
      return prev.filter((r) => r.id !== id);
    });
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (e.dataTransfer.files.length) void addFiles(e.dataTransfer.files);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows.length],
  );

  async function handleImport() {
    if (rows.length === 0) return;
    setIsProcessing(true);

    const working = [...rows];
    for (let i = 0; i < working.length; i++) {
      const r = working[i];
      if (r.status === "done") continue;

      working[i] = { ...r, status: "uploading" };
      setRows([...working]);

      try {
        const url = await cloudinaryService.uploadToCloudinary(r.file, cloudinaryResourceFor(r.mediaType), brandId);
        working[i] = { ...r, status: "done", uploadedUrl: url };
      } catch (err) {
        working[i] = { ...r, status: "error", error: err instanceof Error ? err.message : "Upload failed" };
      }
      setRows([...working]);
    }

    const successful = working.filter((r) => r.status === "done" && r.uploadedUrl);
    if (successful.length === 0) {
      setIsProcessing(false);
      return;
    }

    bulkCreate.mutate(
      {
        brandId,
        assetCollectionId: collectionId ?? null,
        assets: successful.map((r) => ({
          originalUrl: r.uploadedUrl!,
          mediaType: r.mediaType,
          assetType: AssetType.General,
          title: r.title,
        })),
      },
      {
        onSuccess: () => {
          working.forEach((r) => {
            if (r.preview.startsWith("blob:")) URL.revokeObjectURL(r.preview);
          });
          setRows([]);
          setIsProcessing(false);
          onOpenChange(false);
        },
        onError: () => {
          setIsProcessing(false);
        },
      },
    );
  }

  function handleClose(openState: boolean) {
    if (!openState && !isProcessing) onOpenChange(false);
  }

  const doneCount = rows.filter((r) => r.status === "done").length;
  const canImport = rows.length > 0 && !isProcessing;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent data-testid="bulk-import-dialog" className="max-w-xl max-h-[90vh] !overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Bulk Import</DialogTitle>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-y-auto -mx-6 px-6">
          <div className="space-y-4 px-1 pb-1">
            <p className="text-[11px] text-muted-foreground">
              Drop multiple files at once. Everything gets imported as <strong>General</strong> assets with the filename
              as the title. Edit each one later from the asset details.
            </p>

            <motion.div
              animate={isDragOver ? { scale: [1, 1.01, 1] } : { scale: 1 }}
              transition={isDragOver ? { repeat: Infinity, duration: 1.2, ease: "easeInOut" } : { duration: 0.2 }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              data-testid="bulk-drop-zone"
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 transition-all duration-200",
                isDragOver
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/20 hover:border-muted-foreground/40 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]",
              )}
            >
              <div className={cn("rounded-full p-2.5 transition-colors", isDragOver ? "bg-primary/10" : "bg-muted")}>
                <CloudUpload className={cn("h-5 w-5", isDragOver ? "text-primary" : "text-muted-foreground")} />
              </div>
              <p className="text-sm font-medium">{isDragOver ? "Drop here" : "Drop files or click to browse"}</p>
              <p className="text-[11px] text-muted-foreground">
                Up to {MAX_FILE_COUNT} files, 100MB each. Videos {MAX_VIDEO_DURATION_SECS}s or less.
              </p>
              <input
                ref={inputRef}
                type="file"
                multiple
                accept={[...ACCEPTED_IMAGE_TYPES, ...ACCEPTED_VIDEO_TYPES, ...ACCEPTED_AUDIO_TYPES].join(",")}
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) void addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </motion.div>

            <AnimatePresence>
              {rows.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                  className="space-y-1.5 overflow-hidden"
                >
                  {rows.map((row) => (
                    <BulkRowItem key={row.id} row={row} onRemove={removeRow} disabled={isProcessing} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)} disabled={isProcessing}>
            Cancel
          </Button>
          <Button data-testid="bulk-import-submit" onClick={handleImport} disabled={!canImport}>
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Importing {doneCount}/{rows.length}
              </>
            ) : (
              <>
                <CloudUpload className="mr-2 h-4 w-4" />
                Import {rows.length} {rows.length === 1 ? "file" : "files"}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface BulkRowItemProps {
  row: BulkRow;
  onRemove: (id: string) => void;
  disabled: boolean;
}

function BulkRowItem({ row, onRemove, disabled }: BulkRowItemProps) {
  return (
    <div
      className="flex items-center gap-3 rounded-lg border border-white/10 bg-black/[0.02] dark:bg-white/[0.03] px-3 py-2"
      data-testid={`bulk-row-${row.id}`}
    >
      <RowThumbnail row={row} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{row.title}</p>
        <p className="text-[11px] text-muted-foreground">{formatBytes(row.fileSize)}</p>
      </div>
      {row.status === "uploading" && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />}
      {row.status === "done" && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
      {row.status === "error" && (
        <span className="text-[11px] text-destructive shrink-0" title={row.error}>
          Failed
        </span>
      )}
      {!disabled && row.status !== "uploading" && (
        <button
          type="button"
          onClick={() => onRemove(row.id)}
          className="shrink-0 rounded-full p-1 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          aria-label="Remove file"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function RowThumbnail({ row }: { row: BulkRow }) {
  if (row.mediaType === MediaType.Audio) {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-fuchsia-500/20 to-indigo-500/20">
        <Music className="h-4 w-4 text-fuchsia-500" />
      </div>
    );
  }
  if (row.mediaType === MediaType.Video) {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-black/5 dark:bg-white/10">
        <FileVideo className="h-4 w-4 text-muted-foreground" />
      </div>
    );
  }
  return (
    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md bg-muted">
      {row.preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={row.preview} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <ImageIcon className="h-4 w-4 text-muted-foreground" />
        </div>
      )}
    </div>
  );
}
