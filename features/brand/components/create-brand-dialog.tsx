"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateBrand } from "@/features/brand/hooks";
import { DUPLICATE_BRAND_MESSAGE } from "@/features/brand/utils/brand-error";
import { type CreateBrandFormValues, createBrandSchema } from "@/features/brand/validation/create-brand.schema";
import { cn } from "@/lib/utils";
import { BRAND_CATEGORIES } from "../utils/constants/brands.constants";

type BrandCategory = (typeof BRAND_CATEGORIES)[number];

const defaultValues: CreateBrandFormValues = {
  brandName: "",
  selectedCategory: null,
  customCategory: "",
  description: "",
};

interface CreateBrandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateBrandDialog({ open, onOpenChange }: CreateBrandDialogProps) {
  const router = useRouter();
  const {
    mutateAsync: createBrand,
    isLoading,
    isError,
    isDuplicateError,
    errorMessage,
    reset: resetMutation,
  } = useCreateBrand();

  const form = useForm<CreateBrandFormValues>({
    resolver: zodResolver(createBrandSchema),
    defaultValues,
  });

  const selectedCategory = form.watch("selectedCategory");
  const isOthersSelected = selectedCategory === "Others";
  const isValid = form.formState.isValid;

  useEffect(() => {
    if (open) {
      form.reset(defaultValues);
      resetMutation();
    }
  }, [open, form, resetMutation]);

  const handleCategoryChange = (category: BrandCategory) => {
    if (selectedCategory === category) {
      form.setValue("selectedCategory", null, { shouldValidate: true });
      form.setValue("customCategory", "");
      return;
    }
    if (category !== "Others") {
      form.setValue("customCategory", "");
    }
    form.setValue("selectedCategory", category, { shouldValidate: true });
  };

  const onSubmit = async (values: CreateBrandFormValues) => {
    const finalCategory = values.selectedCategory === "Others" ? values.customCategory.trim() : values.selectedCategory;

    try {
      const response = await createBrand({
        name: values.brandName.trim(),
        categories: finalCategory || undefined,
        description: values.description.trim() || undefined,
      });
      posthog.capture("brand_created", {
        brand_id: response.id,
        brand_name: values.brandName.trim(),
        category: finalCategory || null,
        has_description: !!values.description.trim(),
      });
      onOpenChange(false);
      // No cache priming here - CreateBrandResponse only has `id`, not the full Brand shape
      router.push(`/brands/${response.id}/settings`);
    } catch {
      // Error displayed inline via the hook's error state
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (isLoading) return;
        onOpenChange(value);
      }}
    >
      <DialogContent className="sm:max-w-lg" data-testid="create-brand-dialog">
        <DialogHeader>
          <DialogTitle>Create New Brand</DialogTitle>
          <DialogDescription>A brand represents one business or identity across platforms.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 py-2" id="create-brand-form">
            <FormField
              control={form.control}
              name="brandName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Brand Name <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        if (isDuplicateError) resetMutation();
                      }}
                      id="create-brand-name"
                      data-testid="create-brand-name-input"
                      placeholder="Enter your brand name"
                      className={cn("h-11 rounded-xl border-gray-200", isError && "border-destructive")}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {isError && (
              <Alert variant="destructive" data-testid="create-brand-error-alert">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{isDuplicateError ? DUPLICATE_BRAND_MESSAGE : errorMessage}</AlertDescription>
              </Alert>
            )}

            <FormField
              control={form.control}
              name="selectedCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Brand Category</FormLabel>
                  <FormControl>
                    <div className="grid grid-cols-3 gap-2" data-testid="create-brand-category-grid">
                      {BRAND_CATEGORIES.map((category) => (
                        <button
                          key={category}
                          type="button"
                          onClick={() => handleCategoryChange(category)}
                          className={cn(
                            "px-4 py-2 rounded-lg border text-sm font-normal transition-all cursor-pointer",
                            field.value === category
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-gray-200 dark:border-white/10 bg-[#F7F7F7] dark:bg-white/10 text-foreground hover:border-gray-300",
                          )}
                          data-testid={`create-brand-category-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                        >
                          {category}
                        </button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {isOthersSelected && (
              <FormField
                control={form.control}
                name="customCategory"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        aria-label="Custom category"
                        placeholder="Enter your category name"
                        className="h-11 rounded-xl border-gray-200 mb-3"
                        data-testid="create-brand-custom-category-input"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Brand Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      id="create-brand-description"
                      data-testid="create-brand-description-input"
                      placeholder="Tell us about your brand..."
                      rows={3}
                      className="rounded-xl border-gray-200 resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            data-testid="create-brand-cancel-button"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="create-brand-form"
            disabled={!isValid || isLoading}
            data-testid="create-brand-submit-button"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Brand"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
