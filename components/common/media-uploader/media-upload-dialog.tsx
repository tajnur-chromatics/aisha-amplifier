"use client";

import { CloudUpload, Loader2, Upload } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { MAX_FILE_COUNT } from "./constants";
import { FileListItem } from "./file-list-item";
import { UploadDropzone } from "./upload-dropzone";
import { UrlPasteInput } from "./url-paste-input";
import { UploadFile } from "./utils";

export interface MediaUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploadComplete: (urls: Array<{ url: string; mediaType: "image" | "video" | "audio" }>) => void;
  maxFiles?: number;
  title?: string;
  description?: string;
  uploadToCloudinary: (file: File) => Promise<string>;
}

export function MediaUploadDialog({
  open,
  onOpenChange,
  onUploadComplete,
  maxFiles = MAX_FILE_COUNT,
  title = "Upload Media",
  description = "Upload images or videos, or paste a media URL",
  uploadToCloudinary,
}: MediaUploadDialogProps) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<"upload" | "url">("upload");

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setFiles([]);
      setActiveTab("upload");
    }
  }, [open]);

  const handleFilesAdded = useCallback(
    (newFiles: Array<{ file: File; preview: string; mediaType: "image" | "video" | "audio" }>) => {
      setFiles((prev) => {
        const remaining = maxFiles - prev.length;
        if (remaining <= 0) return prev;

        const toAdd = newFiles.slice(0, remaining).map((f) => ({
          id: crypto.randomUUID(),
          file: f.file,
          preview: f.preview,
          status: "pending" as const,
          mediaType: f.mediaType,
        }));

        return [...prev, ...toAdd];
      });
    },
    [maxFiles],
  );

  const handleUrlAdded = useCallback(
    (item: { id: string; url: string; preview: string; mediaType: "image" | "video" | "audio" }) => {
      setFiles((prev) => {
        if (prev.length >= maxFiles) return prev;

        return [
          ...prev,
          {
            id: item.id,
            url: item.url,
            preview: item.preview,
            status: "done" as const,
            uploadedUrl: item.url,
            mediaType: item.mediaType,
          },
        ];
      });
    },
    [maxFiles],
  );

  const handleRemoveFile = useCallback((id: string) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file?.file) {
        // Only revoke for blob URLs (local files)
        if (file.preview.startsWith("blob:")) {
          URL.revokeObjectURL(file.preview);
        }
      }
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const handleUpload = async () => {
    const pendingFiles = files.filter((f) => f.status === "pending");
    if (pendingFiles.length === 0) return;

    setIsUploading(true);

    const updatedFiles = [...files];

    for (let i = 0; i < updatedFiles.length; i++) {
      const file = updatedFiles[i];
      if (file.status !== "pending" || !file.file) continue;

      updatedFiles[i] = { ...file, status: "uploading" };
      setFiles([...updatedFiles]);

      try {
        const uploadedUrl = await uploadToCloudinary(file.file);
        updatedFiles[i] = { ...file, status: "done", uploadedUrl };
      } catch (error) {
        const message = error instanceof Error ? error.message : "Upload failed";
        updatedFiles[i] = { ...file, status: "error", error: message };
      }
      setFiles([...updatedFiles]);
    }

    setIsUploading(false);

    // Get all successfully uploaded URLs
    const successfulUploads = updatedFiles
      .filter((f) => f.status === "done" && f.uploadedUrl)
      .map((f) => ({
        url: f.uploadedUrl!,
        mediaType: f.mediaType,
      }));

    if (successfulUploads.length > 0) {
      onUploadComplete(successfulUploads);
      toast.success(`Uploaded ${successfulUploads.length} file(s) successfully`);
      handleClose();
    }
  };

  const handleClose = (openState: boolean = false) => {
    if (!openState && !isUploading) {
      // Clean up blob URLs
      files.forEach((f) => {
        if (f.preview.startsWith("blob:")) {
          URL.revokeObjectURL(f.preview);
        }
      });
      setFiles([]);
      onOpenChange(false);
    }
  };

  const pendingCount = files.filter((f) => f.status === "pending").length;
  const doneCount = files.filter((f) => f.status === "done").length;
  const canUpload = pendingCount > 0 && !isUploading;

  // Filter files by type for each tab
  const uploadFiles = files.filter((f) => f.file);
  const urlFiles = files.filter((f) => f.url && !f.file);
  const hasUrlItems = urlFiles.length > 0;

  const handleDone = () => {
    // For URL mode, items are already processed, just close and return results
    const successfulUploads = files
      .filter((f) => f.status === "done" && f.uploadedUrl)
      .map((f) => ({
        url: f.uploadedUrl!,
        mediaType: f.mediaType,
      }));
    if (successfulUploads.length > 0) {
      onUploadComplete(successfulUploads);
    }
    handleClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent data-testid="media-upload-dialog" className="max-w-lg max-h-[85vh] !overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-y-auto -mx-6 px-6">
          <div className="space-y-4 px-1 pb-1">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "upload" | "url")}>
              <TabsList className="w-full">
                <TabsTrigger value="upload" className="flex-1">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Files
                </TabsTrigger>
                <TabsTrigger value="url" className="flex-1">
                  <CloudUpload className="h-4 w-4 mr-2" />
                  Paste URL
                </TabsTrigger>
              </TabsList>

              <div className="relative mt-4">
                <AnimatePresence mode="wait">
                  {activeTab === "upload" && (
                    <motion.div
                      key="upload"
                      data-testid="upload-tab-panel"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.15, ease: "easeInOut" }}
                    >
                      <div className="space-y-4">
                        {/* Drop zone */}
                        <UploadDropzone
                          onFilesAdded={handleFilesAdded}
                          disabled={isUploading || uploadFiles.length >= maxFiles}
                          maxFiles={maxFiles}
                        />

                        {/* File list */}
                        <AnimatePresence>
                          {uploadFiles.length > 0 && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-1.5">
                                {uploadFiles.map((f) => (
                                  <FileListItem
                                    key={f.id}
                                    id={f.id}
                                    file={f.file}
                                    url={f.url}
                                    preview={f.preview}
                                    status={f.status}
                                    error={f.error}
                                    mediaType={f.mediaType}
                                    onRemove={handleRemoveFile}
                                    disabled={isUploading}
                                  />
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "url" && (
                    <motion.div
                      key="url"
                      data-testid="url-tab-panel"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.15, ease: "easeInOut" }}
                    >
                      <UrlPasteInput onUrlAdded={handleUrlAdded} disabled={isUploading} />

                      {/* URL-added list */}
                      <AnimatePresence>
                        {urlFiles.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden mt-4"
                          >
                            <Separator className="my-4" />
                            <p className="text-sm font-medium mb-2">Added URLs</p>
                            <div className="space-y-1.5">
                              {urlFiles.map((f) => (
                                <FileListItem
                                  key={f.id}
                                  id={f.id}
                                  url={f.url}
                                  preview={f.preview}
                                  status={f.status}
                                  error={f.error}
                                  mediaType={f.mediaType}
                                  onRemove={handleRemoveFile}
                                  disabled={isUploading}
                                />
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Tabs>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)} disabled={isUploading}>
            Cancel
          </Button>
          {activeTab === "url" ? (
            <Button data-testid="done-button" onClick={handleDone} disabled={!hasUrlItems}>
              Done
            </Button>
          ) : pendingCount > 0 ? (
            <Button data-testid="start-upload-button" onClick={handleUpload} disabled={!canUpload}>
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading {doneCount}/{files.length}
                </>
              ) : (
                <>
                  <CloudUpload className="mr-2 h-4 w-4" />
                  Upload {pendingCount} {pendingCount === 1 ? "file" : "files"}
                </>
              )}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
