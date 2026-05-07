"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Image as ImageIcon, Loader2, Sparkles, Video } from "lucide-react";
import { useRouter } from "next/navigation";
import { use, useCallback, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormItem, FormLabel } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useCreateProductWorkbenchGenerationJob } from "@/features/product-workbench/hooks/use-product-workbench-generation-job";
import { WorkbenchAssetPicker } from "@/features/product-workbench/sub-features/shared";
import type {
  PickerMediaType,
  SlotAsset,
} from "@/features/product-workbench/sub-features/shared/types/workbench-slot.types";
import { GenerationJobType, MediaType } from "@/features/product-workbench/types";
import {
  formatSeconds,
  getVideoDuration,
  MAX_VIDEO_DISPLAY_SECONDS,
  MAX_VIDEO_TOTAL_DURATION_SECONDS,
} from "@/features/product-workbench/utils/video-constraints";
import { cn } from "@/lib/utils";
import { JobReferencesStrip } from "./_components/job-references-strip";
import type { PromptInputHandle } from "./_components/prompt-input";
import { PromptInput } from "./_components/prompt-input";
import { expandReferenceShorthand, parseFrameAssignments } from "./utils/prompt-keyword-parser";

const MAX_IMAGE_REFERENCES = 15;
const MAX_VIDEO_REFERENCES = 9;
const MAX_VIDEO_REFERENCES_COUNT = 3;

const createJobSchema = z.object({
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

export type CreateJobFormValues = z.infer<typeof createJobSchema>;

export interface ReferenceItem {
  id: string;
  type: MediaType;
  url: string;
  durationSec?: number;
}

interface CreateJobPageProps {
  params: Promise<{
    brandId: string;
    workbenchId: string;
  }>;
}

export default function CreateJobPage({ params }: CreateJobPageProps) {
  const unwrappedParams = use(params);
  const brandId = Number(unwrappedParams.brandId);
  const workbenchId = Number(unwrappedParams.workbenchId);
  const router = useRouter();
  const createJob = useCreateProductWorkbenchGenerationJob();

  const [references, setReferences] = useState<ReferenceItem[]>([]);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const promptInputRef = useRef<PromptInputHandle>(null);

  const form = useForm<CreateJobFormValues>({
    resolver: zodResolver(createJobSchema),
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

  const addReference = useCallback(
    async (item: ReferenceItem) => {
      const currentJobType = form.getValues("type");
      const prev = references;

      if (prev.some((r) => r.url === item.url)) return;

      if (currentJobType === GenerationJobType.Image && item.type === MediaType.Video) {
        toast.error("Image generation only accepts image references");
        return;
      }

      const maxTotal = currentJobType === GenerationJobType.Image ? MAX_IMAGE_REFERENCES : MAX_VIDEO_REFERENCES;
      if (prev.length >= maxTotal) {
        toast.error(
          `Maximum ${maxTotal} references allowed for ${currentJobType === GenerationJobType.Image ? "image" : "video"} generation`,
        );
        return;
      }

      if (currentJobType === GenerationJobType.Video && item.type === MediaType.Video) {
        const videoCount = prev.filter((r) => r.type === MediaType.Video).length;
        if (videoCount >= MAX_VIDEO_REFERENCES_COUNT) {
          toast.error(`Maximum ${MAX_VIDEO_REFERENCES_COUNT} video references allowed`);
          return;
        }

        let duration: number;
        try {
          duration = await getVideoDuration(item.url);
        } catch {
          setReferenceError("Couldn't read this video's duration. Try a different file.");
          return;
        }

        const currentTotal = prev
          .filter((r) => r.type === MediaType.Video && r.durationSec != null)
          .reduce((sum, r) => sum + (r.durationSec ?? 0), 0);

        if (currentTotal + duration > MAX_VIDEO_TOTAL_DURATION_SECONDS) {
          const remaining = Math.max(0, MAX_VIDEO_TOTAL_DURATION_SECONDS - currentTotal);
          setReferenceError(
            `Combined video duration must be ≤ ${formatSeconds(MAX_VIDEO_DISPLAY_SECONDS)}. This clip is ${formatSeconds(duration)}; only ${formatSeconds(remaining)} left. Trim it or remove another clip.`,
          );
          return;
        }

        setReferenceError(null);
        setReferences((curr) => {
          if (curr.some((r) => r.url === item.url)) return curr;
          return [...curr, { ...item, durationSec: duration }];
        });
        return;
      }

      setReferenceError(null);
      setReferences((curr) => {
        if (curr.some((r) => r.url === item.url)) return curr;
        return [...curr, item];
      });
    },
    [form, references],
  );

  const removeReference = useCallback((index: number) => {
    setReferences((prev) => prev.filter((_, i) => i !== index));
    setReferenceError(null);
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
    void addReference({ id: crypto.randomUUID(), type: asset.mediaType, url: asset.url });
  }

  const selectedUrls = useMemo(() => new Set(references.map((r) => r.url)), [references]);

  const pickerMediaTypes = useMemo<PickerMediaType[]>(
    () => (jobType === GenerationJobType.Video ? ["image", "video"] : ["image"]),
    [jobType],
  );

  const videoDurationTotalSec = references
    .filter((r) => r.type === MediaType.Video && r.durationSec != null)
    .reduce((sum, r) => sum + (r.durationSec ?? 0), 0);
  const videoOverLimit =
    jobType === GenerationJobType.Video && videoDurationTotalSec > MAX_VIDEO_TOTAL_DURATION_SECONDS;
  const promptValue = form.watch("textPrompt");
  const isFormValid = !!promptValue && promptValue.trim().length > 0;
  const submitDisabled = createJob.isPending || !isFormValid || videoOverLimit;
  const disabledReason = createJob.isPending
    ? null
    : !isFormValid
      ? "Add a prompt to generate."
      : videoOverLimit
        ? `Combined video duration must be ≤ ${formatSeconds(MAX_VIDEO_DISPLAY_SECONDS)}. Currently ${formatSeconds(videoDurationTotalSec)}. Remove or trim a clip.`
        : null;

  const onSubmit = async (data: CreateJobFormValues) => {
    const cleanedReferences = references.length > 0 ? references.map(({ type, url }) => ({ type, url })) : undefined;

    const { firstFrameUrl: promptFirstFrame, lastFrameUrl: promptLastFrame } = parseFrameAssignments(
      data.textPrompt,
      references,
    );

    const firstFrameUrl = promptFirstFrame || data.firstFrameUrl || undefined;
    const lastFrameUrl = promptLastFrame || data.lastFrameUrl || undefined;

    try {
      await createJob.mutateAsync({
        textPrompt: data.textPrompt,
        type: data.type,
        productWorkbenchId: workbenchId,
        firstFrameUrl: jobType === GenerationJobType.Video ? firstFrameUrl : undefined,
        lastFrameUrl: jobType === GenerationJobType.Video ? lastFrameUrl : undefined,
        durationSeconds: jobType === GenerationJobType.Video ? data.durationSeconds || undefined : undefined,
        references: cleanedReferences,
      });

      toast.success("Generation job created");
      router.push(`/brands/${brandId}/product-workbench/${workbenchId}/manage?tab=jobs`);
    } catch {
      toast.error("Failed to create job");
    }
  };

  const submitButton = (
    <Button onClick={form.handleSubmit(onSubmit)} disabled={submitDisabled} data-testid="create-job-submit">
      {createJob.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
      Create Job
    </Button>
  );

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
                <RadioGroupItem value={String(GenerationJobType.Image)} id="type-image" />
                <label htmlFor="type-image" className="text-sm cursor-pointer flex items-center gap-1.5">
                  <ImageIcon className="h-4 w-4" />
                  Image
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value={String(GenerationJobType.Video)} id="type-video" />
                <label htmlFor="type-video" className="text-sm cursor-pointer flex items-center gap-1.5">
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
          form.setValue("textPrompt", expandReferenceShorthand(value, references), { shouldValidate: true })
        }
        onBlur={() => form.trigger("textPrompt")}
        error={form.formState.errors.textPrompt?.message}
        jobType={jobType}
        references={references}
      />
    </div>
  );

  const refsPane = (
    <JobReferencesStrip
      references={references}
      onRemove={removeReference}
      onMove={moveReference}
      onAddClick={() => setPickerOpen(true)}
      onTagClick={(tag) => promptInputRef.current?.insertTag(tag)}
      jobType={jobType}
      error={referenceError}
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
              <Sparkles className="h-5 w-5 text-primary" />
              <h1 className="text-base font-semibold">New Generation Job</h1>
            </div>
          </div>
          {submitDisabled && disabledReason ? (
            <TooltipProvider delayDuration={150}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-block" data-testid="create-job-disabled-tooltip-trigger">
                    {submitButton}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="end" className="max-w-xs text-xs leading-relaxed">
                  {disabledReason}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            submitButton
          )}
        </header>

        <main className="flex-1 min-w-0 lg:min-h-0 bg-card rounded-xl mt-3 flex flex-col lg:overflow-hidden">
          {controlsBar}

          {/* Mobile/tablet: natural stack. PromptInput uses absolute-positioned
              textarea so its parent needs a *definite* height (min-h alone
              doesn't propagate to h-full grandchildren). */}
          <div className="flex flex-col lg:hidden">
            <div className="h-[480px]">{promptPane}</div>
            <div className="border-t">{refsPane}</div>
          </div>

          {/* lg+: resizable vertical split */}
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
