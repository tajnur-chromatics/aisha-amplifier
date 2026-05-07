"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Edit, Image as ImageIcon, Loader2, Video } from "lucide-react";
import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormItem, FormLabel } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Slider } from "@/components/ui/slider";
import {
  useProductWorkbenchGenerationJob,
  useUpdateProductWorkbenchGenerationJob,
} from "@/features/product-workbench/hooks/use-product-workbench-generation-job";
import { WorkbenchAssetPicker } from "@/features/product-workbench/sub-features/shared";
import type {
  PickerMediaType,
  SlotAsset,
} from "@/features/product-workbench/sub-features/shared/types/workbench-slot.types";
import { GenerationJobType, MediaType, WorkbenchGenerationStatusType } from "@/features/product-workbench/types";
import { cn } from "@/lib/utils";
import { JobReferencesStrip } from "../../new/_components/job-references-strip";
import type { PromptInputHandle } from "../../new/_components/prompt-input";
import { PromptInput } from "../../new/_components/prompt-input";
import { expandReferenceShorthand } from "../../new/utils/prompt-keyword-parser";

const MAX_IMAGE_REFERENCES = 15;
const MAX_VIDEO_REFERENCES = 9;
const MAX_VIDEO_REFERENCES_COUNT = 3;

const editJobSchema = z.object({
  textPrompt: z.string().min(1, "Text prompt is required").max(5000),
  type: z.nativeEnum(GenerationJobType),
  firstFrameUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  lastFrameUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  durationSeconds: z
    .number()
    .min(4, "Duration must be at least 4 seconds")
    .max(15, "Duration must be at most 15 seconds")
    .optional(),
});

export type EditJobFormValues = z.infer<typeof editJobSchema>;

interface EditJobPageProps {
  params: Promise<{
    brandId: string;
    workbenchId: string;
    jobId: string;
  }>;
}

interface ReferenceItemWithStatus {
  id: string;
  type: MediaType;
  url: string;
  notFound?: boolean;
}

export default function EditJobPage({ params }: EditJobPageProps) {
  const unwrappedParams = use(params);
  const brandId = Number(unwrappedParams.brandId);
  const workbenchId = Number(unwrappedParams.workbenchId);
  const jobId = Number(unwrappedParams.jobId);
  const router = useRouter();
  const updateJob = useUpdateProductWorkbenchGenerationJob();

  const [references, setReferences] = useState<ReferenceItemWithStatus[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const promptInputRef = useRef<PromptInputHandle>(null);

  const form = useForm<EditJobFormValues>({
    resolver: zodResolver(editJobSchema),
    mode: "onChange",
    defaultValues: {
      textPrompt: "",
      type: GenerationJobType.Image,
      firstFrameUrl: "",
      lastFrameUrl: "",
      durationSeconds: undefined,
    },
  });

  const jobType = form.watch("type");

  const { data: job, isLoading } = useProductWorkbenchGenerationJob(jobId);

  useEffect(() => {
    if (job) {
      if (job.status !== WorkbenchGenerationStatusType.Draft) {
        toast.error("Only pending jobs can be edited");
        router.push(`/brands/${brandId}/product-workbench/${workbenchId}/manage?tab=jobs`);
        return;
      }

      form.reset({
        textPrompt: job.textPrompt || "",
        type: job.type,
        firstFrameUrl: job.firstFrameUrl || "",
        lastFrameUrl: job.lastFrameUrl || "",
        durationSeconds: job.durationSeconds || undefined,
      });

      if (job.references && job.references.length > 0) {
        const refs = job.references.map((ref, index) => ({
          id: `ref-${index}-${ref.url}`,
          type: ref.type,
          url: ref.url || "",
          notFound: !ref.url,
        }));
        setReferences(refs);
      }

      setIsLoaded(true);
    }
  }, [job, form, brandId, workbenchId, router]);

  const addReference = useCallback(
    (item: { type: MediaType; url: string }) => {
      setReferences((prev) => {
        if (prev.some((r) => r.url === item.url)) return prev;

        if (jobType === GenerationJobType.Image && item.type === MediaType.Video) {
          toast.error("Image generation only accepts image references");
          return prev;
        }

        const maxTotal = jobType === GenerationJobType.Image ? MAX_IMAGE_REFERENCES : MAX_VIDEO_REFERENCES;
        if (prev.length >= maxTotal) {
          toast.error(
            `Maximum ${maxTotal} references allowed for ${jobType === GenerationJobType.Image ? "image" : "video"} generation`,
          );
          return prev;
        }

        if (jobType === GenerationJobType.Video && item.type === MediaType.Video) {
          const videoCount = prev.filter((r) => r.type === MediaType.Video).length;
          if (videoCount >= MAX_VIDEO_REFERENCES_COUNT) {
            toast.error(`Maximum ${MAX_VIDEO_REFERENCES_COUNT} video references allowed`);
            return prev;
          }
        }

        return [...prev, { ...item, id: `ref-${Date.now()}-${item.url}` }];
      });
    },
    [jobType],
  );

  const removeReference = useCallback((index: number) => {
    setReferences((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const moveReference = useCallback((from: number, to: number) => {
    setReferences((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  function handlePickerSelect(asset: SlotAsset) {
    addReference({ type: asset.mediaType, url: asset.url });
  }

  const selectedUrls = useMemo(() => new Set(references.map((r) => r.url)), [references]);
  const promptValue = form.watch("textPrompt");

  const pickerMediaTypes = useMemo<PickerMediaType[]>(
    () => (jobType === GenerationJobType.Video ? ["image", "video"] : ["image"]),
    [jobType],
  );

  const onSubmit = async (data: EditJobFormValues) => {
    const cleanedReferences =
      references.length > 0
        ? references.filter((r) => !r.notFound && r.url).map(({ type, url }) => ({ type, url }))
        : undefined;

    try {
      await updateJob.mutateAsync({
        productWorkbenchGenerationJobId: jobId,
        textPrompt: data.textPrompt,
        type: data.type,
        firstFrameUrl: jobType === GenerationJobType.Video ? data.firstFrameUrl || undefined : undefined,
        lastFrameUrl: jobType === GenerationJobType.Video ? data.lastFrameUrl || undefined : undefined,
        durationSeconds: jobType === GenerationJobType.Video ? data.durationSeconds || undefined : undefined,
        references: cleanedReferences,
      });

      toast.success("Generation job updated");
      router.push(`/brands/${brandId}/product-workbench/${workbenchId}/manage?tab=jobs`);
    } catch {
      toast.error("Failed to update job");
    }
  };

  if (isLoading || !isLoaded) {
    return (
      <div className="flex items-center justify-center h-[calc(100dvh-4rem)]">
        <div className="flex items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">Loading job details...</span>
        </div>
      </div>
    );
  }

  // Strip ignores notFound; map to plain ReferenceItem shape.
  const referencesForStrip = references.map((r) => ({ id: r.id, type: r.type, url: r.url }));

  const controlsBar = (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-6 py-3 border-b">
      <Controller
        control={form.control}
        name="type"
        render={({ field }) => (
          <FormItem className="flex flex-row items-center gap-3 space-y-0">
            <FormLabel className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
              Generation Type
            </FormLabel>
            <RadioGroup
              onValueChange={(v) => field.onChange(Number(v))}
              value={String(field.value)}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value={String(GenerationJobType.Image)} id="type-image-edit" />
                <label htmlFor="type-image-edit" className="text-sm cursor-pointer flex items-center gap-1.5">
                  <ImageIcon className="h-4 w-4" />
                  Image
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value={String(GenerationJobType.Video)} id="type-video-edit" />
                <label htmlFor="type-video-edit" className="text-sm cursor-pointer flex items-center gap-1.5">
                  <Video className="h-4 w-4" />
                  Video
                </label>
              </div>
            </RadioGroup>
          </FormItem>
        )}
      />

      <div
        aria-hidden={jobType !== GenerationJobType.Video}
        className={cn(
          "transition-opacity duration-150",
          jobType === GenerationJobType.Video ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      >
        <Controller
          control={form.control}
          name="durationSeconds"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center gap-3 space-y-0 min-w-[260px]">
              <FormLabel className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                Duration
              </FormLabel>
              <Slider
                min={4}
                max={15}
                step={1}
                value={[field.value ?? 8]}
                onValueChange={(values) => field.onChange(values[0])}
                data-testid="job-duration"
                className="flex-1 py-2"
                disabled={jobType !== GenerationJobType.Video}
              />
              <span className="text-xs font-mono text-primary tabular-nums w-8 text-right">{field.value || 8}s</span>
            </FormItem>
          )}
        />
      </div>
    </div>
  );

  const promptPane = (
    <div className="h-full min-h-0 p-4 sm:p-6 lg:p-8">
      <PromptInput
        ref={promptInputRef}
        value={promptValue ?? ""}
        onChange={(value: string) =>
          form.setValue("textPrompt", expandReferenceShorthand(value, referencesForStrip), { shouldValidate: true })
        }
        onBlur={() => form.trigger("textPrompt")}
        error={form.formState.errors.textPrompt?.message}
        jobType={jobType}
        references={referencesForStrip}
      />
    </div>
  );

  const refsPane = (
    <JobReferencesStrip
      references={referencesForStrip}
      onRemove={removeReference}
      onMove={moveReference}
      onAddClick={() => setPickerOpen(true)}
      onTagClick={(tag) => promptInputRef.current?.insertTag(tag)}
      jobType={jobType}
    />
  );

  return (
    <Form {...form}>
      <div className="-m-3 flex flex-col bg-background p-3 lg:overflow-hidden lg:h-[calc(100dvh-4.75rem)]">
        <header className="flex items-center justify-between px-4 lg:px-6 h-14 border-b bg-background flex-shrink-0">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push(`/brands/${brandId}/product-workbench/${workbenchId}/manage?tab=jobs`)}
              data-testid="back-button"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-primary" />
              <h1 className="text-base font-semibold">Edit Generation Job</h1>
            </div>
          </div>
          <Button onClick={form.handleSubmit(onSubmit)} disabled={updateJob.isPending} data-testid="edit-job-submit">
            {updateJob.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </header>

        <main className="flex-1 min-w-0 lg:min-h-0 bg-card rounded-xl mt-3 flex flex-col lg:overflow-hidden">
          {controlsBar}

          <div className="flex flex-col lg:hidden">
            <div className="h-[480px]">{promptPane}</div>
            <div className="border-t">{refsPane}</div>
          </div>

          <div className="hidden lg:flex flex-1 min-h-0">
            <ResizablePanelGroup orientation="horizontal">
              <ResizablePanel defaultSize={45} minSize={20}>
                {promptPane}
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={55} minSize={20}>
                {refsPane}
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
        </main>
      </div>

      <WorkbenchAssetPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        workbenchId={workbenchId}
        brandId={brandId}
        selectedUrls={selectedUrls}
        mediaTypeFilter={pickerMediaTypes}
        onSelect={handlePickerSelect}
        title="Pick a reference"
      />
    </Form>
  );
}
