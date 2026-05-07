"use client";

import { CheckCircle2, CloudUpload, FileVideo, ImageIcon, Link as LinkIcon, Loader2, Music, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ACCEPTED_AUDIO_TYPES,
  ACCEPTED_IMAGE_TYPES,
  ACCEPTED_TYPES,
  ACCEPTED_VIDEO_TYPES,
  getMediaTypeFromFile,
  getMediaTypeFromUrl,
  isValidMediaUrl,
  probeVideoDuration,
  stripExtension,
} from "@/components/common/media-uploader/utils";
import { AnimatedTabs } from "@/components/ui/animated-tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBrandContext } from "@/context/brand-context";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import type { ConnectedPage } from "@/features/social-connections/facebook/types";
import { cn } from "@/lib/utils";
import { cloudinaryService } from "@/services/cloudinary-service";
import { getAccountAvatarUrl } from "@/utils/social";

import { useCreateAsset } from "../hooks/use-brand-assets";
import type { BrandAsset } from "../types";
import { ASSET_TYPE_LABELS, AssetStatus, AssetType, CreatedBySource, MediaType } from "../types";
import { cloudinaryResourceFor, formatBytes, previewFor, unionToMediaType } from "../utils/upload-helpers";

const MAX_FILE_SIZE = 100 * 1024 * 1024;
// Downstream video pipelines (e.g. SeeDance) cap clips at ~15.2s. Round down
// to 15s so a tiny encoder rounding error doesn't block a valid clip later.
const MAX_VIDEO_DURATION_SECS = 15;

type Source = "file" | "url";
type Status = "idle" | "uploading" | "done" | "error";

interface AssetSource {
  source: Source;
  file?: File;
  sourceUrl?: string;
  preview: string;
  mediaType: MediaType;
  fileName: string;
  fileSize: number | null;
}

function deriveTitleFromUrl(url: string): string {
  try {
    const path = new URL(url).pathname;
    const last = path.split("/").filter(Boolean).pop() ?? url;
    return stripExtension(decodeURIComponent(last)) || "Untitled";
  } catch {
    return "Untitled";
  }
}

function defaultAssetType(media: MediaType): AssetType {
  if (media === MediaType.Audio) return AssetType.Audio;
  if (media === MediaType.Video) return AssetType.Clip;
  return AssetType.Product;
}

function allowedMediaForAssetType(type: AssetType): MediaType[] {
  if (type === AssetType.Audio) return [MediaType.Audio];
  if (type === AssetType.Clip) return [MediaType.Video];
  return [MediaType.Image];
}

function acceptForAssetType(type: AssetType): string {
  if (type === AssetType.Audio) return ACCEPTED_AUDIO_TYPES.join(",");
  if (type === AssetType.Clip) return ACCEPTED_VIDEO_TYPES.join(",");
  return ACCEPTED_IMAGE_TYPES.join(",");
}

function mediaLabel(media: MediaType): string {
  if (media === MediaType.Audio) return "audio";
  if (media === MediaType.Video) return "video";
  return "image";
}

function assetTypeMediaLabel(type: AssetType): string {
  if (type === AssetType.Audio) return "audio";
  if (type === AssetType.Clip) return "video";
  return "image";
}

function PageAvatar({ page }: { page: ConnectedPage }) {
  const avatarUrl = getAccountAvatarUrl(page);
  const name = page.instagramUsername || page.pageName;
  return (
    <Avatar className="h-5 w-5 shrink-0">
      <AvatarImage src={avatarUrl} alt={name} />
      <AvatarFallback className="text-[9px]">{name.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}

interface UploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: number;
  collectionId?: number | null;
  /** Pre-fill the asset type selector when the caller already knows it. */
  initialAssetType?: AssetType;
  /** Fires after the asset is saved. Lets in-chat pickers append + auto-select. */
  onUploaded?: (asset: BrandAsset) => void;
}

export function UploadDialog({
  open,
  onOpenChange,
  brandId,
  collectionId,
  initialAssetType,
  onUploaded,
}: UploadDialogProps) {
  const [asset, setAsset] = useState<AssetSource | null>(null);
  const [assetType, setAssetType] = useState<AssetType>(initialAssetType ?? AssetType.Product);
  const [assetTypeTouched, setAssetTypeTouched] = useState(false);
  const [title, setTitle] = useState("");
  const [productName, setProductName] = useState("");
  const [userPageTokenId, setUserPageTokenId] = useState<number | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const [inputTab, setInputTab] = useState<"file" | "url">("file");
  const [isDragOver, setIsDragOver] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const createAsset = useCreateAsset(brandId);

  const { isBrandReady, selectedBrand } = useBrandContext();
  const connectedPagesQuery = useConnectedPages(isBrandReady ? selectedBrand?.brandId : undefined);
  const connectedPages = useMemo(() => {
    if (!connectedPagesQuery.data) return [];
    return connectedPagesQuery.data.flatMap((token) => token.connectedPages);
  }, [connectedPagesQuery.data]);

  function reset() {
    if (asset?.preview.startsWith("blob:")) URL.revokeObjectURL(asset.preview);
    setAsset(null);
    setAssetType(initialAssetType ?? AssetType.Product);
    setAssetTypeTouched(false);
    setTitle("");
    setProductName("");
    setUserPageTokenId(null);
    setUrlInput("");
    setUrlError(null);
    setInputTab("file");
    setStatus("idle");
    setErrorMessage(null);
  }

  useEffect(() => {
    // reset captures every dialog field; including it in deps would re-fire on
    // every keystroke. Only `open` flipping false should trigger a reset.
    if (!open) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function applyMediaType(mediaType: MediaType) {
    // Audio media must use Audio asset type. Otherwise auto-derive only if
    // user hasn't manually picked yet. Lock asset type to Audio when audio.
    if (mediaType === MediaType.Audio) {
      setAssetType(AssetType.Audio);
      setAssetTypeTouched(true); // lock - user can't change while audio
      return;
    }
    if (assetType === AssetType.Audio) {
      setAssetType(initialAssetType ?? defaultAssetType(mediaType));
      setAssetTypeTouched(false);
      return;
    }
    // When the caller pre-filled the asset type (e.g. avatar picker), respect
    // it instead of auto-deriving Product/Clip from the file's media type.
    if (!assetTypeTouched && initialAssetType == null) {
      setAssetType(defaultAssetType(mediaType));
    }
  }

  async function adoptFile(file: File) {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error(`${file.name}: unsupported type`);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error(`${file.name}: exceeds 100MB`);
      return;
    }

    const mediaType = unionToMediaType(getMediaTypeFromFile(file));

    const allowed = allowedMediaForAssetType(assetType);
    if (!allowed.includes(mediaType)) {
      toast.error(
        `${ASSET_TYPE_LABELS[assetType]} requires ${assetTypeMediaLabel(assetType)} files. Got ${mediaLabel(mediaType)}.`,
      );
      return;
    }

    if (mediaType === MediaType.Video) {
      const probeUrl = URL.createObjectURL(file);
      try {
        const duration = await probeVideoDuration(probeUrl);
        if (duration > MAX_VIDEO_DURATION_SECS) {
          toast.error(`Video too long: ${duration.toFixed(1)}s. Max ${MAX_VIDEO_DURATION_SECS}s for clips.`);
          return;
        }
      } catch {
        toast.error("Could not read video metadata. File may be corrupt.");
        return;
      } finally {
        URL.revokeObjectURL(probeUrl);
      }
    }

    if (asset?.preview.startsWith("blob:")) URL.revokeObjectURL(asset.preview);

    setAsset({
      source: "file",
      file,
      preview: previewFor(file, mediaType),
      mediaType,
      fileName: file.name,
      fileSize: file.size,
    });

    if (!title.trim()) setTitle(stripExtension(file.name) || "Untitled");
    applyMediaType(mediaType);
  }

  async function adoptUrl() {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setUrlError("Paste a media URL first");
      return;
    }
    if (!isValidMediaUrl(trimmed)) {
      setUrlError("Must start with http:// or https://");
      return;
    }

    const mediaType = unionToMediaType(getMediaTypeFromUrl(trimmed));

    const allowedUrl = allowedMediaForAssetType(assetType);
    if (!allowedUrl.includes(mediaType)) {
      setUrlError(`${ASSET_TYPE_LABELS[assetType]} requires ${assetTypeMediaLabel(assetType)} URLs.`);
      return;
    }

    if (mediaType === MediaType.Video) {
      try {
        const duration = await probeVideoDuration(trimmed);
        if (duration > MAX_VIDEO_DURATION_SECS) {
          setUrlError(`Video too long: ${duration.toFixed(1)}s. Max ${MAX_VIDEO_DURATION_SECS}s for clips.`);
          return;
        }
      } catch {
        // CORS or unreachable - allow upload to proceed and let backend
        // enforce the cap rather than blocking on a probe we can't run.
      }
    }

    if (asset?.preview.startsWith("blob:")) URL.revokeObjectURL(asset.preview);

    const derived = deriveTitleFromUrl(trimmed);
    setAsset({
      source: "url",
      sourceUrl: trimmed,
      preview: mediaType === MediaType.Image ? trimmed : "",
      mediaType,
      fileName: derived,
      fileSize: null,
    });

    if (!title.trim()) setTitle(derived);
    applyMediaType(mediaType);

    setUrlInput("");
    setUrlError(null);
  }

  function clearAsset() {
    if (asset?.preview.startsWith("blob:")) URL.revokeObjectURL(asset.preview);
    setAsset(null);
    if (asset?.mediaType === MediaType.Audio) {
      // Re-allow asset type editing once audio cleared.
      setAssetTypeTouched(false);
      setAssetType(initialAssetType ?? AssetType.Product);
    }
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) adoptFile(file);
    },
    // adoptFile closes over asset, assetType, title; listing them keeps the
    // callback in sync without pulling adoptFile (which is redefined every render).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [asset, assetType, title],
  );

  async function handleUpload() {
    if (!asset) return;
    if (!title.trim()) {
      titleInputRef.current?.focus();
      toast.error("Title is required");
      return;
    }

    setStatus("uploading");
    setErrorMessage(null);

    try {
      const cloudinaryUrl =
        asset.source === "url"
          ? await cloudinaryService.fetchMediaUrl(asset.sourceUrl!)
          : await cloudinaryService.uploadToCloudinary(asset.file!, cloudinaryResourceFor(asset.mediaType), brandId);

      const trimmedTitle = title.trim();
      const trimmedProduct = productName.trim();
      const productNameValue = assetType === AssetType.Product && trimmedProduct.length > 0 ? trimmedProduct : null;
      createAsset.mutate(
        {
          brandId,
          originalUrl: cloudinaryUrl,
          mediaType: asset.mediaType,
          assetType,
          title: trimmedTitle,
          productName: productNameValue,
          assetCollectionId: collectionId ?? null,
          userPageTokenId,
        },
        {
          onSuccess: (res) => {
            setStatus("done");
            // Synthesize a BrandAsset for inline pickers so they can append +
            // auto-select without waiting on a refetch. Server-side fields
            // (tags, generatedDescription) start empty and fill in via the
            // React Query refetch the mutation triggers.
            onUploaded?.({
              brandAssetId: res.id ?? 0,
              mediaType: asset.mediaType,
              assetType,
              status: AssetStatus.Uploaded,
              originalUrl: cloudinaryUrl,
              cloudinaryPublicId: null,
              mediaPropertiesJson: null,
              title: trimmedTitle,
              productName: productNameValue,
              sku: null,
              userNotes: null,
              tags: "",
              generatedDescription: null,
              useAsContentRef: false,
              brandId,
              assetCollectionId: collectionId ?? null,
              assetCollectionName: null,
              userPageTokenId,
              processingError: null,
              createdBySource: CreatedBySource.UserUpload,
              createdAt: new Date().toISOString(),
            });
            onOpenChange(false);
          },
          onError: () => {
            setStatus("error");
            setErrorMessage("Failed to save asset. Try again.");
          },
        },
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setStatus("error");
      setErrorMessage(message);
    }
  }

  function handleClose(openState: boolean) {
    if (!openState && status !== "uploading") {
      onOpenChange(false);
    }
  }

  const isAudio = asset?.mediaType === MediaType.Audio;
  const showProductName = assetType === AssetType.Product;
  const canUpload = asset !== null && title.trim().length > 0 && status !== "uploading";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent data-testid="upload-dialog" className="max-w-xl max-h-[90vh] !overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Upload Asset</DialogTitle>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-y-auto -mx-6 px-6">
          <div className="space-y-5 px-1 pb-1">
            {/* Asset Type */}
            <div className="space-y-2">
              <Label htmlFor="asset-type-select">Asset type</Label>
              <Select
                value={String(assetType)}
                onValueChange={(v) => {
                  const next = Number(v) as AssetType;
                  setAssetType(next);
                  setAssetTypeTouched(true);
                  // Drop staged asset if its media no longer matches the new type.
                  if (asset && !allowedMediaForAssetType(next).includes(asset.mediaType)) {
                    clearAsset();
                  }
                }}
                disabled={status === "uploading" || isAudio}
              >
                <SelectTrigger className="w-full" id="asset-type-select" data-testid="upload-asset-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ASSET_TYPE_LABELS)
                    .filter(([value]) => {
                      const num = Number(value) as AssetType;
                      // When audio media uploaded, lock options to Audio only.
                      // Otherwise expose every type, including Audio.
                      if (isAudio) return num === AssetType.Audio;
                      return true;
                    })
                    .map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground">
                {isAudio
                  ? "Audio files are always saved as Audio."
                  : assetType === AssetType.Clip
                    ? "Clips accept video files only."
                    : assetType === AssetType.Audio
                      ? "Audio assets accept audio files only."
                      : "Pick how this asset will be used. Images only for this type."}
              </p>
            </div>

            {/* Source picker - File or URL (mutually exclusive tabs) */}
            <div className="space-y-2">
              <Label>Source</Label>
              {asset ? (
                <FileChip asset={asset} onRemove={clearAsset} disabled={status === "uploading"} />
              ) : (
                <div className="space-y-2">
                  <AnimatedTabs<"file" | "url">
                    tabs={[
                      { id: "file", label: "File", icon: <CloudUpload className="h-3.5 w-3.5" /> },
                      { id: "url", label: "URL", icon: <LinkIcon className="h-3.5 w-3.5" /> },
                    ]}
                    activeTab={inputTab}
                    onTabChange={(id) => {
                      setInputTab(id);
                      if (id === "file") setUrlError(null);
                    }}
                    className="w-fit"
                  />

                  {inputTab === "file" ? (
                    <DropZone
                      isDragOver={isDragOver}
                      assetType={assetType}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragOver(true);
                      }}
                      onDragLeave={() => setIsDragOver(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                    />
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex gap-2">
                        <Input
                          type="url"
                          placeholder="https://example.com/song.mp3"
                          value={urlInput}
                          onChange={(e) => {
                            setUrlInput(e.target.value);
                            if (urlError) setUrlError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              adoptUrl();
                            }
                          }}
                          className={urlError ? "border-destructive" : ""}
                          disabled={status === "uploading"}
                          data-testid="upload-url-input"
                          autoFocus
                        />
                        <Button type="button" variant="secondary" onClick={adoptUrl} data-testid="upload-url-add">
                          Add
                        </Button>
                      </div>
                      {urlError && <p className="text-xs text-destructive">{urlError}</p>}
                    </div>
                  )}
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept={acceptForAssetType(assetType)}
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) adoptFile(f);
                  e.target.value = "";
                }}
              />
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="upload-title">Title</Label>
              <div className="relative">
                <Input
                  id="upload-title"
                  ref={titleInputRef}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give this asset a clear name"
                  disabled={status === "uploading"}
                  className="pr-8"
                  data-testid="upload-title-input"
                />
                {title.length > 0 && status !== "uploading" && (
                  <button
                    type="button"
                    onClick={() => {
                      setTitle("");
                      titleInputRef.current?.focus();
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                    aria-label="Clear title"
                    data-testid="upload-title-clear"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">Required. Auto-filled from filename - edit anytime.</p>
            </div>

            {/* Product name (Product type only) */}
            <AnimatePresence initial={false}>
              {showProductName && (
                <motion.div
                  key="product-name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                  className="space-y-2 overflow-hidden"
                >
                  <Label htmlFor="upload-product-name">Product name</Label>
                  <Input
                    id="upload-product-name"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="e.g. Red Sneakers (optional)"
                    disabled={status === "uploading"}
                    data-testid="upload-product-name"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Page / account (optional) */}
            {connectedPages.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="upload-page-select">Page / account (optional)</Label>
                <Select
                  value={userPageTokenId === null ? "0" : String(userPageTokenId)}
                  onValueChange={(v) => setUserPageTokenId(v === "0" ? null : Number(v))}
                  disabled={status === "uploading"}
                >
                  <SelectTrigger id="upload-page-select" className="w-full" data-testid="upload-page-select">
                    {(() => {
                      const selected = connectedPages.find((p) => p.userPageTokenId === userPageTokenId);
                      if (!selected) return <span>All pages</span>;
                      return (
                        <div className="flex items-center gap-2">
                          <PageAvatar page={selected} />
                          <span>
                            {selected.instagramUsername ? `@${selected.instagramUsername}` : selected.pageName}
                          </span>
                        </div>
                      );
                    })()}
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">All pages</SelectItem>
                    {connectedPages.map((page) => (
                      <SelectItem key={page.userPageTokenId} value={String(page.userPageTokenId)}>
                        <div className="flex items-center gap-2">
                          <PageAvatar page={page} />
                          <span>{page.instagramUsername ? `@${page.instagramUsername}` : page.pageName}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground">
                  Scope this asset to a specific page. Leave on All pages to share across the brand.
                </p>
              </div>
            )}

            <AnimatePresence initial={false}>
              {errorMessage && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {errorMessage}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)} disabled={status === "uploading"}>
            Cancel
          </Button>
          <Button data-testid="start-upload-button" onClick={handleUpload} disabled={!canUpload}>
            {status === "uploading" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <CloudUpload className="h-4 w-4" />
                Upload
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface DropZoneProps {
  isDragOver: boolean;
  assetType: AssetType;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onClick: () => void;
}

function DropZone({ isDragOver, assetType, onDragOver, onDragLeave, onDrop, onClick }: DropZoneProps) {
  const hint =
    assetType === AssetType.Audio
      ? "Audio only - max 100MB."
      : assetType === AssetType.Clip
        ? `Video only - max 100MB, ${MAX_VIDEO_DURATION_SECS}s or less.`
        : "Image only - max 100MB.";
  return (
    <motion.div
      animate={isDragOver ? { scale: [1, 1.01, 1] } : { scale: 1 }}
      transition={isDragOver ? { repeat: Infinity, duration: 1.2, ease: "easeInOut" } : { duration: 0.2 }}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={onClick}
      data-testid="upload-drop-zone"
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
      <p className="text-sm font-medium">{isDragOver ? "Drop here" : "Click to browse or drop a file"}</p>
      <p className="text-[11px] text-muted-foreground">{hint}</p>
    </motion.div>
  );
}

interface FileChipProps {
  asset: AssetSource;
  onRemove: () => void;
  disabled: boolean;
}

function FileChip({ asset, onRemove, disabled }: FileChipProps) {
  return (
    <div
      className="flex items-center gap-3 rounded-lg border border-white/10 bg-black/[0.02] dark:bg-white/[0.03] p-3"
      data-testid="upload-file-chip"
    >
      <Thumbnail asset={asset} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{asset.fileName}</p>
        <p className="text-[11px] text-muted-foreground">
          {asset.source === "url" ? "URL" : asset.fileSize ? formatBytes(asset.fileSize) : ""}
          {asset.source === "url" && asset.sourceUrl ? ` - ${new URL(asset.sourceUrl).host}` : ""}
        </p>
      </div>
      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
      {!disabled && (
        <button
          type="button"
          onClick={onRemove}
          className="shrink-0 rounded-full p-1 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          aria-label="Remove file"
          data-testid="upload-file-remove"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function Thumbnail({ asset }: { asset: AssetSource }) {
  if (asset.mediaType === MediaType.Audio) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-fuchsia-500/20 to-indigo-500/20">
        <Music className="h-5 w-5 text-fuchsia-500" />
      </div>
    );
  }
  if (asset.mediaType === MediaType.Video) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-black/5 dark:bg-white/10">
        <FileVideo className="h-5 w-5 text-muted-foreground" />
      </div>
    );
  }
  return (
    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-muted">
      {asset.preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={asset.preview} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <ImageIcon className="h-5 w-5 text-muted-foreground" />
        </div>
      )}
    </div>
  );
}
