"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, FileUp, Globe, Loader2, Type, X } from "lucide-react";
import { motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useBrandContext } from "@/context/brand-context";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import type { ConnectedPage } from "@/features/brand/types";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { cn } from "@/lib/utils";
import { getAccountAvatarUrl } from "@/utils/social";

import { useCreateKnowledgeItem } from "../hooks/use-knowledge-bank";
import { CATEGORY_LABELS, KnowledgeCategory, KnowledgeSourceType } from "../types";

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

const ACCEPTED_FILE_TYPES: Record<string, KnowledgeSourceType> = {
  "application/pdf": KnowledgeSourceType.Pdf,
  "application/msword": KnowledgeSourceType.Doc,
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": KnowledgeSourceType.Doc,
  "text/plain": KnowledgeSourceType.Text,
};

const ACCEPTED_EXTENSIONS: Record<string, KnowledgeSourceType> = {
  pdf: KnowledgeSourceType.Pdf,
  doc: KnowledgeSourceType.Doc,
  docx: KnowledgeSourceType.Doc,
  txt: KnowledgeSourceType.Text,
};

function getSourceTypeFromFile(file: File): KnowledgeSourceType | null {
  if (ACCEPTED_FILE_TYPES[file.type]) return ACCEPTED_FILE_TYPES[file.type];
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext && ACCEPTED_EXTENSIONS[ext]) return ACCEPTED_EXTENSIONS[ext];
  return null;
}

const sourceTypeMap: Record<string, KnowledgeSourceType> = {
  url: KnowledgeSourceType.Url,
  text: KnowledgeSourceType.Text,
};

const sourceTypeLabels: Record<
  string,
  { label: string; icon: React.ElementType; color: string; bg: string; description: string }
> = {
  url: {
    label: "From URL",
    icon: Globe,
    color: "text-blue-500 dark:text-blue-400",
    bg: "bg-blue-500/10 dark:bg-blue-500/15",
    description: "Import content from any webpage",
  },
  file: {
    label: "Upload File",
    icon: FileUp,
    color: "text-violet-500 dark:text-violet-400",
    bg: "bg-violet-500/10 dark:bg-violet-500/15",
    description: "Upload PDF, Word, or text files",
  },
  text: {
    label: "Write Text",
    icon: Type,
    color: "text-emerald-500 dark:text-emerald-400",
    bg: "bg-emerald-500/10 dark:bg-emerald-500/15",
    description: "Type or paste content directly",
  },
};

const baseSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  category: z.nativeEnum(KnowledgeCategory),
  userPageTokenId: z.number().optional(),
});

const urlSchema = baseSchema.extend({
  url: z.string().min(1, "URL is required"),
  isSinglePage: z.boolean(),
});

const fileSchema = baseSchema;

const textSchema = baseSchema.extend({
  content: z.string().min(1, "Content is required"),
});

type UrlFormValues = z.infer<typeof urlSchema>;
type FileFormValues = z.infer<typeof fileSchema>;
type TextFormValues = z.infer<typeof textSchema>;
type FormValues = UrlFormValues | TextFormValues | FileFormValues;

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

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function CreateKnowledgeItem() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type") || "url";
  const typeInfo = sourceTypeLabels[typeParam] || sourceTypeLabels.url;
  const TypeIcon = typeInfo.icon;

  const { brandIdFromUrl, selectedBrand, isBrandReady } = useBrandContext();
  const brandId = brandIdFromUrl ?? 0;

  const connectedPagesQuery = useConnectedPages(isBrandReady ? selectedBrand?.brandId : undefined);
  const connectedPages = useMemo(() => {
    if (!connectedPagesQuery.data) return [];
    return connectedPagesQuery.data.flatMap((token) => token.connectedPages);
  }, [connectedPagesQuery.data]);

  const createMutation = useCreateKnowledgeItem(brandId);

  // File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const schema = typeParam === "url" ? urlSchema : typeParam === "file" ? fileSchema : textSchema;

  const form = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema as any),
    defaultValues: {
      title: "",
      category: KnowledgeCategory.General,
      userPageTokenId: undefined,
      ...(typeParam === "url" ? { url: "", isSinglePage: true } : {}),
      ...(typeParam === "text" ? { content: "" } : {}),
    },
  });

  function validateFile(file: File): string | null {
    if (file.size > MAX_FILE_SIZE) return `File too large. Maximum size is ${formatFileSize(MAX_FILE_SIZE)}.`;
    const sourceType = getSourceTypeFromFile(file);
    if (!sourceType) return "Unsupported file type. Please upload a PDF, Word document, or text file.";
    return null;
  }

  function handleFileSelect(file: File) {
    const error = validateFile(file);
    if (error) {
      toast.error(error);
      return;
    }
    setSelectedFile(file);
    // Auto-fill title from filename if empty
    if (!form.getValues("title")) {
      const nameWithoutExt = file.name.replace(/\.[^.]+$/, "");
      form.setValue("title", nameWithoutExt);
    }
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  async function onSubmit(values: FormValues) {
    if (typeParam === "file") {
      if (!selectedFile) {
        toast.error("Please select a file to upload.");
        return;
      }

      const fileSourceType = getSourceTypeFromFile(selectedFile);
      if (!fileSourceType) return;

      setIsUploading(true);
      try {
        const fileUrl = await uploadToCloudinary(selectedFile, "raw");

        const payload: Parameters<typeof createMutation.mutate>[0] = {
          sourceType: fileSourceType,
          category: values.category,
          title: values.title,
          url: fileUrl,
          brandId,
        };
        if (values.userPageTokenId) payload.userPageTokenId = values.userPageTokenId;

        createMutation.mutate(payload, {
          onSuccess: () => router.push(`/brands/${brandIdFromUrl}/knowledge-bank`),
          onSettled: () => setIsUploading(false),
        });
      } catch {
        toast.error("Failed to upload file. Please try again.");
        setIsUploading(false);
      }
      return;
    }

    const sourceType = sourceTypeMap[typeParam] ?? KnowledgeSourceType.Url;
    const payload: Parameters<typeof createMutation.mutate>[0] = {
      sourceType,
      category: values.category,
      title: values.title,
      brandId,
      ...("url" in values
        ? {
            url: values.url.startsWith("http") ? values.url : `https://${values.url}`,
            isSinglePage: values.isSinglePage,
          }
        : {}),
      ...("content" in values ? { content: values.content } : {}),
    };
    if (values.userPageTokenId) payload.userPageTokenId = values.userPageTokenId;

    createMutation.mutate(payload, {
      onSuccess: () => {
        router.push(`/brands/${brandIdFromUrl}/knowledge-bank`);
      },
    });
  }

  const isSubmitting = createMutation.isPending || isUploading;

  return (
    <div data-testid="create-knowledge-item" className="flex flex-col gap-6 h-full max-w-2xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg"
          onClick={() => router.push(`/brands/${brandIdFromUrl}/knowledge-bank`)}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-3">
          <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", typeInfo.bg)}>
            <TypeIcon className={cn("h-4.5 w-4.5", typeInfo.color)} />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">{typeInfo.label}</h1>
            <p className="text-xs text-muted-foreground">{typeInfo.description}</p>
          </div>
        </div>
      </div>

      {/* Form card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        className="rounded-xl bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 shadow-sm p-6"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              data-testid="knowledge-title-input"
              placeholder="Give this knowledge source a name"
              {...form.register("title")}
            />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>

          {/* URL-specific fields */}
          {typeParam === "url" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="url">URL</Label>
                <div className="flex">
                  <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-black/[0.03] dark:bg-white/[0.06] px-3 text-sm text-muted-foreground">
                    https://
                  </span>
                  <Input
                    id="url"
                    data-testid="knowledge-url-input"
                    placeholder="example.com"
                    className="rounded-l-none"
                    {...form.register("url" as never, {
                      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                        e.target.value = e.target.value.replace(/^https?:\/\//, "");
                      },
                    })}
                  />
                </div>
                {(form.formState.errors as Record<string, { message?: string }>).url && (
                  <p className="text-xs text-destructive">
                    {(form.formState.errors as Record<string, { message?: string }>).url?.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Crawl depth</Label>
                <RadioGroup
                  data-testid="single-page-toggle"
                  value={form.watch("isSinglePage" as never) ? "single" : "deep"}
                  onValueChange={(v) => form.setValue("isSinglePage" as never, (v === "single") as never)}
                  className="flex flex-col gap-2"
                >
                  <label className="flex items-center gap-3 rounded-lg bg-black/[0.02] dark:bg-white/[0.03] px-4 py-3 cursor-pointer">
                    <RadioGroupItem value="single" />
                    <div>
                      <p className="text-sm font-medium">Single page</p>
                      <p className="text-[11px] text-muted-foreground">Only crawl the provided URL</p>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 rounded-lg bg-black/[0.02] dark:bg-white/[0.03] px-4 py-3 cursor-pointer">
                    <RadioGroupItem value="deep" />
                    <div>
                      <p className="text-sm font-medium">Deep crawl</p>
                      <p className="text-[11px] text-muted-foreground">Crawl up to 20 linked pages</p>
                    </div>
                  </label>
                </RadioGroup>
              </div>
            </>
          )}

          {/* File upload */}
          {typeParam === "file" && (
            <div className="space-y-2">
              <Label>File</Label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />
              {!selectedFile ? (
                <div
                  data-testid="knowledge-file-dropzone"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 cursor-pointer transition-colors",
                    isDragOver
                      ? "border-violet-500/50 bg-violet-500/5"
                      : "border-muted-foreground/25 hover:border-muted-foreground/40 bg-black/[0.01] dark:bg-white/[0.02]",
                  )}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10 dark:bg-violet-500/15">
                    <FileUp className="h-5 w-5 text-violet-500 dark:text-violet-400" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium">Drop your file here or click to browse</p>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      PDF, Word, or text files - max {formatFileSize(MAX_FILE_SIZE)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-lg bg-black/[0.02] dark:bg-white/[0.03] px-4 py-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 dark:bg-violet-500/15">
                    <FileUp className="h-4.5 w-4.5 text-violet-500 dark:text-violet-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                    <p className="text-[11px] text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Text-specific fields */}
          {typeParam === "text" && (
            <div className="space-y-2">
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                data-testid="knowledge-content-input"
                placeholder="Write or paste your knowledge content here..."
                rows={10}
                className="resize-y min-h-[200px]"
                {...form.register("content" as never)}
              />
              {(form.formState.errors as Record<string, { message?: string }>).content && (
                <p className="text-xs text-destructive">
                  {(form.formState.errors as Record<string, { message?: string }>).content?.message}
                </p>
              )}
            </div>
          )}

          <div className="h-px bg-white/10 my-1" />

          {/* Category */}
          <div className="space-y-2">
            <Label>Category</Label>
            <Select
              value={String(form.watch("category"))}
              onValueChange={(v) => form.setValue("category", Number(v) as KnowledgeCategory)}
            >
              <SelectTrigger data-testid="knowledge-category-select" className="w-full">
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

          {/* Page / Account selector */}
          <div className="space-y-2">
            <Label>Page / Account</Label>
            <Select
              value={form.watch("userPageTokenId") ? String(form.watch("userPageTokenId")) : ""}
              onValueChange={(v) => form.setValue("userPageTokenId", Number(v))}
            >
              <SelectTrigger data-testid="knowledge-page-select" className="w-full">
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

          {/* Uploading indicator */}
          {isUploading && (
            <Alert className="rounded-xl">
              <Loader2 className="h-4 w-4 animate-spin" />
              <AlertDescription>Uploading file...</AlertDescription>
            </Alert>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/brands/${brandIdFromUrl}/knowledge-bank`)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-testid="create-knowledge-submit"
              disabled={isSubmitting || (typeParam === "file" && !selectedFile)}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? "Creating..." : "Create"}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
