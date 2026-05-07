"use client";

// TODO: Add image reference upload/preview support (referenceImageUrls field)
// TODO: Wire up referenceImagePreference, referenceImageUsageNote, strictlyFollowReferenceImages in form UI
// TODO: UI tweaks to edit preference dialog layout and preference cards

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CheckboxMultiSelect } from "@/components/common/checkbox-multi-select";
import { TagInput } from "@/components/common/tag-input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { useUpdatePagePreference } from "../hooks/use-update-page-preference";
import type { PagePreference } from "../types";
import { getPostTypeOptions, parsePostTypes } from "../utils";

const editPreferenceSchema = z.object({
  language: z.array(z.string()).min(1, "At least one language is required"),
  mainContent: z.string().min(1, "Main content is required"),
  subContents: z.string().min(1, "Sub topics are required"),
  postTypes: z.array(z.string()).min(1, "At least one post type is required"),
  targetAudience: z.string().min(1, "Target audience is required"),
  maxDailyPosts: z.number().min(0).max(8),
  referenceImageUrls: z.string(),
  referenceImagePreference: z.coerce.number().min(0).max(2),
  referenceImageUsageNote: z.string(),
  strictlyFollowReferenceImages: z.boolean(),
});

type EditPreferenceFormValues = z.infer<typeof editPreferenceSchema>;

interface EditPreferenceDialogProps {
  preference: PagePreference | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loginMethod?: string | null;
}

export function EditPreferenceDialog({ preference, open, onOpenChange, loginMethod }: EditPreferenceDialogProps) {
  const updatePreference = useUpdatePagePreference();

  const form = useForm<EditPreferenceFormValues>({
    resolver: zodResolver(editPreferenceSchema),
    defaultValues: {
      language: [] as string[],
      mainContent: "",
      subContents: "",
      postTypes: [] as string[],
      targetAudience: "",
      maxDailyPosts: 3,
      referenceImageUrls: "",
      referenceImagePreference: 0,
      referenceImageUsageNote: "",
      strictlyFollowReferenceImages: false,
    },
  });

  // Pre-fill form when preference changes or dialog re-opens
  useEffect(() => {
    if (preference && open) {
      form.reset({
        language: preference.language
          ? preference.language
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
        mainContent: preference.mainContent || "",
        subContents: preference.subContents || "",
        postTypes: preference.postTypes
          ? parsePostTypes(preference.postTypes).filter((v) =>
              getPostTypeOptions(preference.platform, loginMethod)
                .filter((o) => !o.disabled)
                .some((o) => o.value === v),
            )
          : [],
        targetAudience: preference.targetAudience || "",
        maxDailyPosts: preference.maxDailyPosts ?? 3,
        referenceImageUrls: preference.referenceImageUrls || "",
        referenceImagePreference: preference.referenceImagePreference ?? 0,
        referenceImageUsageNote: preference.referenceImageUsageNote || "",
        strictlyFollowReferenceImages: preference.strictlyFollowReferenceImages ?? false,
      });
    }
  }, [preference, open, form, loginMethod]);

  const onSubmit = (data: EditPreferenceFormValues) => {
    if (!preference) return;
    updatePreference.mutate(
      {
        pagePreferenceId: preference.pagePreferenceId,
        language: data.language.join(","),
        mainContent: data.mainContent,
        subContents: data.subContents,
        postTypes: data.postTypes.join(","),
        targetAudience: data.targetAudience,
        referenceImageUrls: data.referenceImageUrls,
        referenceImagePreference: data.referenceImagePreference,
        referenceImageUsageNote: data.referenceImageUsageNote,
        strictlyFollowReferenceImages: data.strictlyFollowReferenceImages,
        maxDailyPosts: data.maxDailyPosts,
        userId: preference.userId,
        userPageTokenId: preference.userPageTokenId,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[600px] w-[95vw] sm:w-full max-h-[85vh] flex flex-col p-0 overflow-x-hidden"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogHeader className="p-4 sm:p-6 pb-2">
          <DialogTitle>Edit Page Preference</DialogTitle>
          <DialogDescription>Update the content preferences for this page.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-2 space-y-5">
              {/* Language */}
              <FormField
                control={form.control}
                name="language"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Language</FormLabel>
                    <FormControl>
                      <TagInput
                        tags={field.value}
                        onTagsChange={field.onChange}
                        placeholder="e.g. English, Spanish"
                        disabled={updatePreference.isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Main Content */}
              <FormField
                control={form.control}
                name="mainContent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Main Content</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g. Artificial Intelligence, Machine Learning"
                        rows={2}
                        {...field}
                        disabled={updatePreference.isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Sub Contents */}
              <FormField
                control={form.control}
                name="subContents"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sub Topics</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g. Neural Networks, Deep Learning, Innovation"
                        rows={2}
                        {...field}
                        disabled={updatePreference.isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Post Types */}
              <FormField
                control={form.control}
                name="postTypes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Post Types</FormLabel>
                    <FormControl>
                      <CheckboxMultiSelect
                        options={getPostTypeOptions(preference?.platform, loginMethod)}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select at least one post type"
                        disabled={updatePreference.isPending}
                        isShowComingSoon={false}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Target Audience */}
              <FormField
                control={form.control}
                name="targetAudience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Audience</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g. Tech Enthusiasts, AI Developers"
                        rows={2}
                        {...field}
                        disabled={updatePreference.isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Max Daily Posts */}
              <FormField
                control={form.control}
                name="maxDailyPosts"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Daily Posts: {field.value}</FormLabel>
                    <FormControl>
                      <div className="w-full">
                        <Slider
                          min={0}
                          max={8}
                          step={1}
                          value={[field.value]}
                          onValueChange={([val]) => field.onChange(val)}
                          disabled={updatePreference.isPending}
                          className="w-full **:data-[slot=slider-range]:bg-primary **:data-[slot=slider-thumb]:bg-primary **:data-[slot=slider-thumb]:border-white **:data-[slot=slider-thumb]:border-2 **:data-[slot=slider-track]:bg-gray-300 dark:**:data-[slot=slider-track]:bg-white/10"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="p-4 sm:p-6 pt-4 border-t mt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={updatePreference.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updatePreference.isPending}>
                {updatePreference.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
