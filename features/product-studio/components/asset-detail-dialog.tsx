"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, FileVideo, Info, Music, X } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { TagInput } from "@/components/common/tag-input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useBrandContext } from "@/context/brand-context";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import type { ConnectedPage } from "@/features/social-connections/facebook/types";
import { scaleIn, spring } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { getAccountAvatarUrl } from "@/utils/social";

import { useAssetCollections } from "../hooks/use-asset-collections";
import { useUpdateAsset, useUpdateAssetTags } from "../hooks/use-brand-assets";
import { ASSET_TYPE_LABELS, AssetType, type BrandAsset, MediaType, parseTags } from "../types";

const schema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  assetType: z.nativeEnum(AssetType),
  productName: z.string().trim().max(200).optional().or(z.literal("")),
  tags: z.array(z.string()),
  userNotes: z.string().max(1000).optional().or(z.literal("")),
  assetCollectionId: z.number().nullable(),
  useAsContentRef: z.boolean(),
  userPageTokenId: z.number().nullable(),
});

type FormValues = z.infer<typeof schema>;

interface AssetDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  asset: BrandAsset | null;
  brandId: number;
}

function PageAvatar({ page }: { page: ConnectedPage }) {
  const avatarUrl = getAccountAvatarUrl(page);
  const name = page.instagramUsername || page.pageName;

  return (
    <div className="relative shrink-0">
      <Avatar className="h-6 w-6">
        <AvatarImage src={avatarUrl} alt={name} />
        <AvatarFallback className="text-[10px]">{name.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
    </div>
  );
}

export function AssetDetailDialog({ open, onOpenChange, asset, brandId }: AssetDetailDialogProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const updateAsset = useUpdateAsset(brandId);
  const updateTags = useUpdateAssetTags(brandId);
  const { isBrandReady, selectedBrand } = useBrandContext();

  // Collections for the dropdown
  const { data: collections } = useAssetCollections(brandId, open);

  // Connected pages for page selector
  const connectedPagesQuery = useConnectedPages(isBrandReady ? selectedBrand?.brandId : undefined);
  const connectedPages = useMemo(() => {
    if (!connectedPagesQuery.data) return [];
    return connectedPagesQuery.data.flatMap((token) => token.connectedPages);
  }, [connectedPagesQuery.data]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      assetType: AssetType.General,
      productName: "",
      tags: [],
      userNotes: "",
      assetCollectionId: null,
      useAsContentRef: false,
      userPageTokenId: null,
    },
  });

  const titleInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) setImgLoaded(false);
  }, [open]);

  useEffect(() => {
    if (open && asset) {
      form.reset({
        title: asset.title ?? "",
        assetType: asset.assetType,
        productName: asset.productName ?? "",
        tags: parseTags(asset.tags),
        userNotes: asset.userNotes ?? "",
        assetCollectionId: asset.assetCollectionId,
        useAsContentRef: asset.useAsContentRef,
        userPageTokenId: asset.userPageTokenId,
      });
    }
  }, [open, asset, form]);

  function onSubmit(values: FormValues) {
    if (!asset) return;

    // Save tags if changed
    const originalTags = parseTags(asset.tags);
    const tagsChanged = values.tags.length !== originalTags.length || values.tags.some((t, i) => t !== originalTags[i]);
    if (tagsChanged) {
      updateTags.mutate({
        brandAssetId: asset.brandAssetId,
        tags: values.tags,
      });
    }

    updateAsset.mutate(
      {
        brandAssetId: asset.brandAssetId,
        title: values.title.trim(),
        assetType: values.assetType,
        productName:
          values.assetType === AssetType.Product && values.productName && values.productName.trim().length > 0
            ? values.productName.trim()
            : null,
        userNotes: values.userNotes || null,
        assetCollectionId: values.assetCollectionId,
        useAsContentRef: values.useAsContentRef,
        userPageTokenId: values.userPageTokenId,
      },
      { onSuccess: () => onOpenChange(false) },
    );
  }

  if (!asset) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="asset-detail-dialog"
        className="max-w-2xl max-h-[90vh] !overflow-hidden flex flex-col"
      >
        <DialogHeader>
          <DialogTitle>Asset Details</DialogTitle>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="space-y-5 px-1 pb-1">
            {/* Media preview */}
            <motion.div
              {...scaleIn}
              transition={spring}
              className="relative w-full max-h-[300px] overflow-hidden rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center"
            >
              {asset.mediaType === MediaType.Audio ? (
                <div className="flex h-48 w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-fuchsia-500/10 to-indigo-500/10">
                  <Music className="h-12 w-12 text-fuchsia-500" />
                  {asset.originalUrl && (
                    <audio src={asset.originalUrl} controls className="w-3/4" preload="metadata">
                      <track kind="captions" />
                    </audio>
                  )}
                </div>
              ) : asset.mediaType === MediaType.Video ? (
                asset.originalUrl ? (
                  <video
                    src={asset.originalUrl}
                    controls
                    preload="metadata"
                    className="show-controls max-h-[300px] w-full bg-black"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center">
                    <FileVideo className="h-12 w-12 text-muted-foreground/30" />
                  </div>
                )
              ) : asset.originalUrl ? (
                <>
                  {!imgLoaded && <Skeleton className="w-full h-[200px] rounded-xl" />}
                  {imgLoaded && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={asset.originalUrl}
                      alt=""
                      role="presentation"
                      className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
                    />
                  )}
                  <Image
                    src={asset.originalUrl}
                    alt="Asset preview"
                    width={600}
                    height={300}
                    className={cn("relative object-contain max-h-[300px] w-auto", !imgLoaded && "invisible absolute")}
                    sizes="(max-width: 768px) 100vw, 600px"
                    onLoad={() => setImgLoaded(true)}
                  />
                </>
              ) : (
                <div className="flex h-48 items-center justify-center">
                  <Eye className="h-12 w-12 text-muted-foreground/20" />
                </div>
              )}
            </motion.div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-muted-foreground">
                {asset.mediaType === MediaType.Audio
                  ? "Audio"
                  : asset.mediaType === MediaType.Video
                    ? "Video"
                    : "Image"}
              </span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...spring, delay: 0.1 }}
            >
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  {/* Title */}
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <div className="relative">
                          <FormControl>
                            <Input
                              {...field}
                              ref={(el) => {
                                field.ref(el);
                                titleInputRef.current = el;
                              }}
                              placeholder="Title (required)"
                              className="pr-8"
                              data-testid="asset-detail-title"
                            />
                          </FormControl>
                          {field.value && field.value.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                form.setValue("title", "", { shouldDirty: true, shouldValidate: true });
                                titleInputRef.current?.focus();
                              }}
                              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                              aria-label="Clear title"
                              data-testid="asset-detail-title-clear"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Asset type */}
                  <FormField
                    control={form.control}
                    name="assetType"
                    render={({ field }) => {
                      const isAudioMedia = asset.mediaType === MediaType.Audio;
                      return (
                        <FormItem>
                          <FormLabel>Asset type</FormLabel>
                          <Select
                            value={String(field.value)}
                            onValueChange={(v) => field.onChange(Number(v) as AssetType)}
                            disabled={isAudioMedia}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full" data-testid="asset-detail-type">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(ASSET_TYPE_LABELS)
                                .filter(([value]) => {
                                  const num = Number(value) as AssetType;
                                  // Audio asset type is reserved for audio media files only.
                                  if (num === AssetType.Audio) return isAudioMedia;
                                  return !isAudioMedia;
                                })
                                .map(([value, label]) => (
                                  <SelectItem key={value} value={value}>
                                    {label}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      );
                    }}
                  />

                  {/* Product name (only for Product assets) */}
                  {form.watch("assetType") === AssetType.Product && (
                    <FormField
                      control={form.control}
                      name="productName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Product name</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Product name (optional)"
                              data-testid="asset-detail-product-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {/* Tags */}
                  <FormField
                    control={form.control}
                    name="tags"
                    render={({ field }) => (
                      <FormItem>
                        <TagInput
                          tags={field.value}
                          onTagsChange={field.onChange}
                          label="Tags"
                          placeholder="Add a tag..."
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Separator />

                  {/* User Notes */}
                  <FormField
                    control={form.control}
                    name="userNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea
                            data-testid="asset-notes"
                            placeholder="Your notes about this asset..."
                            rows={2}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Collection selector */}
                  <FormField
                    control={form.control}
                    name="assetCollectionId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Collection</FormLabel>
                        <Select
                          value={field.value?.toString() ?? "none"}
                          onValueChange={(val) => field.onChange(val === "none" ? null : Number(val))}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="asset-collection-select" className="w-full">
                              <SelectValue placeholder="No collection" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="none">No collection</SelectItem>
                            {collections.map((c) => (
                              <SelectItem key={c.assetCollectionId} value={c.assetCollectionId.toString()}>
                                {c.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Content Reference toggle */}
                  <FormField
                    control={form.control}
                    name="useAsContentRef"
                    render={({ field }) => (
                      <div className="flex items-center justify-between rounded-lg bg-black/[0.02] dark:bg-white/[0.03] border border-white/10 p-3">
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium">Use as content reference</p>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-[250px]">
                                  <p className="text-xs">
                                    Turning this on means the AI will use this image as visual context when generating
                                    posts, captions, and other content for your brand.
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </div>

                            <p className="text-xs text-muted-foreground">
                              When enabled, AI will reference this asset when creating content
                            </p>
                          </div>
                        </div>
                        <Switch
                          data-testid="asset-detail-ref-toggle"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </div>
                    )}
                  />

                  {/* Page / Account selector */}
                  <FormField
                    control={form.control}
                    name="userPageTokenId"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-2">
                          <FormLabel>Page / Account</FormLabel>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3.5 w-3.5 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent side="top" className="max-w-[250px]">
                              <p className="text-xs">
                                Select a specific page or account to use this asset for. If set to "All pages", it will
                                be available across all connected accounts.
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Select
                          value={field.value?.toString() ?? "0"}
                          onValueChange={(val) => field.onChange(val === "0" ? null : Number(val))}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="asset-page-select" className="w-full justify-start gap-2">
                              {(() => {
                                const selected = connectedPages.find((p) => p.userPageTokenId === field.value);
                                if (!selected) return <span>All pages</span>;
                                return (
                                  <div className="flex items-center gap-2">
                                    <PageAvatar page={selected} />
                                    <span>
                                      {selected.instagramUsername
                                        ? `@${selected.instagramUsername}`
                                        : selected.pageName}
                                    </span>
                                  </div>
                                );
                              })()}
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="0">All pages</SelectItem>
                            {connectedPages.map((page) => (
                              <SelectItem key={page.userPageTokenId} value={page.userPageTokenId.toString()}>
                                <div className="flex items-center gap-2">
                                  <PageAvatar page={page} />
                                  <span>{page.instagramUsername ? `@${page.instagramUsername}` : page.pageName}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
            </motion.div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            data-testid="save-asset-button"
            disabled={updateAsset.isPending || !form.formState.isDirty}
            onClick={form.handleSubmit(onSubmit)}
          >
            {updateAsset.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
