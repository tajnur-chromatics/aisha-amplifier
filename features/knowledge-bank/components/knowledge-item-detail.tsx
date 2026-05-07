"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { ArrowLeft, FileText, FileUp, Globe, Loader2, RotateCcw, Trash2, Type } from "lucide-react";
import { motion } from "motion/react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useBrandContext } from "@/context/brand-context";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import type { ConnectedPage } from "@/features/brand/types";
import { spring, stagger } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { getAccountAvatarUrl } from "@/utils/social";

import {
  useDeleteKnowledgeItem,
  useKnowledgeBankChunks,
  useKnowledgeBankItem,
  useUpdateKnowledgeItem,
} from "../hooks/use-knowledge-bank";
import {
  CATEGORY_LABELS,
  KnowledgeCategory,
  KnowledgeItemStatus,
  KnowledgeSourceType,
  SOURCE_TYPE_LABELS,
} from "../types";
import { KnowledgeStatusBadge } from "./knowledge-status-badge";

const schema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  category: z.nativeEnum(KnowledgeCategory),
  userPageTokenId: z.number().min(1, "Please select a page"),
});

type FormValues = z.infer<typeof schema>;

const sourceTypeConfig: Record<
  KnowledgeSourceType,
  { icon: React.ElementType; color: string; bg: string; border: string }
> = {
  [KnowledgeSourceType.Url]: {
    icon: Globe,
    color: "text-blue-500 dark:text-blue-400",
    bg: "bg-blue-500/10 dark:bg-blue-500/15",
    border: "border-blue-500/40 dark:border-blue-400/40",
  },
  [KnowledgeSourceType.Pdf]: {
    icon: FileText,
    color: "text-rose-500 dark:text-rose-400",
    bg: "bg-rose-500/10 dark:bg-rose-500/15",
    border: "border-rose-500/40 dark:border-rose-400/40",
  },
  [KnowledgeSourceType.Text]: {
    icon: Type,
    color: "text-emerald-500 dark:text-emerald-400",
    bg: "bg-emerald-500/10 dark:bg-emerald-500/15",
    border: "border-emerald-500/40 dark:border-emerald-400/40",
  },
  [KnowledgeSourceType.Doc]: {
    icon: FileUp,
    color: "text-violet-500 dark:text-violet-400",
    bg: "bg-violet-500/10 dark:bg-violet-500/15",
    border: "border-violet-500/40 dark:border-violet-400/40",
  },
};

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

const allCategories = Object.values(KnowledgeCategory).filter((v) => typeof v === "number") as KnowledgeCategory[];

export function KnowledgeItemDetail() {
  const router = useRouter();
  const params = useParams();
  const itemId = Number(params.itemId);
  const { brandIdFromUrl, selectedBrand, isBrandReady } = useBrandContext();
  const brandId = brandIdFromUrl ?? 0;

  const { data: item, isLoading } = useKnowledgeBankItem(itemId);
  const isReady = item?.status === KnowledgeItemStatus.Ready;
  const { data: chunks, isLoading: chunksLoading } = useKnowledgeBankChunks(itemId, isReady);
  const updateMutation = useUpdateKnowledgeItem(brandId);
  const deleteMutation = useDeleteKnowledgeItem(brandId);

  const connectedPagesQuery = useConnectedPages(isBrandReady ? selectedBrand?.brandId : undefined);
  const connectedPages = useMemo(() => {
    if (!connectedPagesQuery.data) return [];
    return connectedPagesQuery.data.flatMap((token) => token.connectedPages);
  }, [connectedPagesQuery.data]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      category: KnowledgeCategory.General,
      userPageTokenId: 0,
    },
  });

  useEffect(() => {
    if (item) {
      form.reset({
        title: item.title,
        category: item.category,
        userPageTokenId: item.userPageTokenId,
      });
    }
  }, [item, form]);

  function onSubmit(values: FormValues) {
    if (!item) return;
    updateMutation.mutate({
      knowledgeBankItemId: item.knowledgeBankItemId,
      title: values.title,
      category: values.category,
      userPageTokenId: values.userPageTokenId,
    });
  }

  function handleDelete() {
    if (!item) return;
    deleteMutation.mutate(item.knowledgeBankItemId, {
      onSuccess: () => router.push(`/brands/${brandIdFromUrl}/knowledge-bank`),
    });
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 max-w-3xl mx-auto w-full p-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-9 w-9 rounded-lg" />
          <div className="space-y-1.5">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3.5 w-32" />
          </div>
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 h-full">
        <p className="text-muted-foreground">Knowledge item not found</p>
        <Button variant="outline" onClick={() => router.push(`/brands/${brandIdFromUrl}/knowledge-bank`)}>
          Back to Knowledge Bank
        </Button>
      </div>
    );
  }

  const config = sourceTypeConfig[item.sourceType];
  const SourceIcon = config.icon;
  const isDirty = form.formState.isDirty;
  const watchedPageTokenId = form.watch("userPageTokenId");

  return (
    <div data-testid="knowledge-item-detail" className="flex flex-col gap-6 h-full max-w-3xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg"
            onClick={() => router.push(`/brands/${brandIdFromUrl}/knowledge-bank`)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", config.bg)}>
            <SourceIcon className={cn("h-4.5 w-4.5", config.color)} />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">{item.title}</h1>
            <p className="text-xs text-muted-foreground">{SOURCE_TYPE_LABELS[item.sourceType]}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <KnowledgeStatusBadge status={item.status} />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent data-testid="delete-knowledge-dialog">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Knowledge Item</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete &quot;{item.title}&quot;? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Processing error */}
      {item.processingError && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl bg-destructive/10 border border-destructive/20 p-4 text-sm text-destructive"
        >
          <p className="font-medium mb-1">Processing Error</p>
          <p>{item.processingError}</p>
        </motion.div>
      )}

      {/* Main card - info + editable fields */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
        className="rounded-xl bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 shadow-sm p-6"
      >
        {/* Read-only info */}
        <div className="space-y-4 mb-6">
          {/* Metadata row */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {item.wordCount != null && <span className="tabular-nums">{item.wordCount.toLocaleString()} words</span>}
            {item.chunkCount != null && <span className="tabular-nums">{item.chunkCount} sections</span>}
            {item.createdAt && (
              <span>Created {format(parseBackendTimestamp(item.createdAt), "MMM d, yyyy 'at' h:mm a")}</span>
            )}
            {item.lastProcessedAt && (
              <span>Processed {format(parseBackendTimestamp(item.lastProcessedAt), "MMM d, yyyy 'at' h:mm a")}</span>
            )}
          </div>

          {/* URL */}
          {item.url && (
            <div className="flex items-center gap-3 rounded-lg bg-black/[0.02] dark:bg-white/[0.03] px-4 py-3">
              <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", config.bg)}>
                <Globe className={cn("h-3.5 w-3.5", config.color)} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-muted-foreground mb-0.5">Source URL</p>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-500 hover:underline truncate block"
                >
                  {item.url}
                </a>
              </div>
              {item.isSinglePage && (
                <Badge
                  variant="outline"
                  className="text-[10px] font-normal shrink-0 bg-black/[0.02] dark:bg-white/[0.03]"
                >
                  Single page
                </Badge>
              )}
            </div>
          )}

          {/* Content preview */}
          {item.contentPreview && (
            <div className={cn("rounded-lg bg-black/[0.02] dark:bg-white/[0.03] p-4 border-l-2", config.border)}>
              <p className="text-xs font-medium text-muted-foreground mb-2">Content Preview</p>
              <div className="max-h-[300px] overflow-y-auto">
                <p className="text-sm leading-[1.7] text-foreground/80 whitespace-pre-wrap">
                  {item.contentPreview}
                  {item.wordCount != null &&
                    item.contentPreview &&
                    item.wordCount > item.contentPreview.split(/\s+/).length &&
                    "..."}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="h-px bg-white/10 mb-5" />

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" data-testid="detail-title-input" {...form.register("title")} />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Category</Label>
            <Select
              value={String(form.watch("category"))}
              onValueChange={(v) =>
                form.setValue("category", Number(v) as KnowledgeCategory, {
                  shouldDirty: true,
                })
              }
            >
              <SelectTrigger data-testid="detail-category-select" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allCategories.map((cat) => (
                  <SelectItem key={cat} value={String(cat)}>
                    {CATEGORY_LABELS[cat]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Page / Account</Label>
            <Select
              key={watchedPageTokenId || "empty"}
              value={watchedPageTokenId ? String(watchedPageTokenId) : ""}
              onValueChange={(v) => form.setValue("userPageTokenId", Number(v), { shouldDirty: true })}
            >
              <SelectTrigger data-testid="detail-page-select" className="w-full">
                <SelectValue placeholder="Select a page or account" />
              </SelectTrigger>
              <SelectContent>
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
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" data-testid="save-knowledge-item" disabled={!isDirty || updateMutation.isPending}>
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
            <Button type="button" variant="outline" disabled={!isDirty} onClick={() => form.reset()}>
              <RotateCcw className="h-3.5 w-3.5" />
              Discard
            </Button>
          </div>
        </form>
      </motion.div>

      {/* Chunks - only show when item is ready */}
      {isReady && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring, delay: 0.15 }}
          className="rounded-xl bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 shadow-sm p-6"
        >
          <h2 className="text-sm font-semibold tracking-tight mb-4">
            Content Sections
            <span className="ml-2 text-xs font-normal text-muted-foreground tabular-nums">({chunks?.length ?? 0})</span>
          </h2>

          {chunksLoading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading content...
            </div>
          )}

          {chunks && chunks.length === 0 && (
            <p className="text-sm text-muted-foreground py-4">No content sections extracted yet</p>
          )}

          {chunks && chunks.length > 0 && (
            <Accordion type="multiple" className="space-y-2">
              {chunks.map((chunk, i) => (
                <motion.div
                  key={chunk.knowledgeBankChunkId}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...spring, ...stagger(0.05)(i) }}
                >
                  <AccordionItem
                    value={String(chunk.knowledgeBankChunkId)}
                    className="rounded-lg border border-white/15 dark:border-white/10 bg-black/[0.01] dark:bg-white/[0.02] px-4 transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                  >
                    <AccordionTrigger className="text-sm py-3 hover:no-underline">
                      <div className="flex items-center gap-2.5">
                        <Badge
                          variant="outline"
                          className="text-[10px] font-mono tabular-nums shrink-0 bg-black/[0.02] dark:bg-white/[0.03]"
                        >
                          #{chunk.chunkIndex + 1}
                        </Badge>
                        <span className="text-muted-foreground line-clamp-1 text-left">
                          {chunk.chunkSummary || chunk.chunkText.slice(0, 80) + "..."}
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed whitespace-pre-wrap pb-4 text-muted-foreground">
                      {chunk.chunkText}
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              ))}
            </Accordion>
          )}
        </motion.div>
      )}
    </div>
  );
}
