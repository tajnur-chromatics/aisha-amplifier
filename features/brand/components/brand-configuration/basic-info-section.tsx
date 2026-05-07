import { AlertCircle, ImageIcon, Upload } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useFormContext } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { InputWithPrefix } from "@/components/ui/input-with-prefix";
import { Label } from "@/components/ui/label";
import { BrandDescriptionField } from "@/features/brand/components/brand-configuration/brand-description-field";
import type { BasicInfoSectionProps } from "@/features/brand/types/brand-configuration.types";
import { CATEGORIES, type Category } from "@/features/brand/types/brand-configuration.types";
import { DUPLICATE_BRAND_MESSAGE } from "@/features/brand/utils/brand-error";
import type { BrandConfigurationFormValues } from "@/features/brand/validation/brand-configuration.schema";
import { cn } from "@/lib/utils";

export function BasicInfoSection({
  isSubmitting,
  logoPreviewUrl,
  bannerPreviewUrl,
  onLogoFileChange,
  onBannerFileChange,
  duplicateError,
  onDuplicateErrorClear,
}: BasicInfoSectionProps) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<BrandConfigurationFormValues>();

  const selectedCategory = watch("selectedCategory");
  const isOthersSelected = selectedCategory === "Others";

  // Selecting a concrete category must also clear the custom text input,
  // otherwise stale custom text could be submitted when switching back from "Others"

  const handleCategorySelect = (category: Category) => {
    if (selectedCategory === category) {
      setValue("selectedCategory", null);
      setValue("customCategory", "");
      return;
    }
    setValue("selectedCategory", category);
    if (category !== "Others") {
      setValue("customCategory", "");
    }
  };

  return (
    <>
      {/* Brand Name */}
      <div className="space-y-2">
        <Label htmlFor="brandName" className="font-medium text-foreground">
          Brand Name <span className="text-destructive">*</span>
        </Label>
        <Input
          id="brandName"
          data-testid="brand-name-input"
          placeholder="Enter your brand name"
          disabled={isSubmitting}
          className={cn(
            "h-11 rounded-xl bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10",
            (errors.brandName || duplicateError) && "border-destructive",
          )}
          {...register("brandName", {
            onChange: () => {
              if (duplicateError) onDuplicateErrorClear?.();
            },
          })}
        />
        {errors.brandName && <p className="text-sm text-destructive">{errors.brandName.message}</p>}
        {duplicateError && (
          <Alert variant="destructive" data-testid="duplicate-brand-alert">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{DUPLICATE_BRAND_MESSAGE}</AlertDescription>
          </Alert>
        )}
      </div>

      {/* Brand Category */}
      <div className="space-y-2">
        <Label className="font-medium text-foreground">Brand Category</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => handleCategorySelect(category)}
              disabled={isSubmitting}
              className={cn(
                "px-4 py-2 rounded-lg border text-sm font-normal transition-all cursor-pointer",
                selectedCategory === category
                  ? "border-primary bg-primary/10 text-primary"
                  : "bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10 text-foreground hover:border-gray-300",
                isSubmitting && "opacity-50 cursor-not-allowed",
              )}
            >
              {category}
            </button>
          ))}
        </div>
        {isOthersSelected && (
          <Input
            placeholder="Enter your category name"
            disabled={isSubmitting}
            className="h-11 rounded-xl bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10 mt-3"
            {...register("customCategory")}
          />
        )}
      </div>

      {/* Brand Description */}
      <BrandDescriptionField isSubmitting={isSubmitting} />

      {/* Website */}
      <div className="space-y-2">
        <Label htmlFor="websites" className="font-medium text-foreground">
          Website
        </Label>
        <InputWithPrefix
          prefix="https://"
          id="websites"
          data-testid="brand-website-input"
          placeholder="yourbrand.com"
          disabled={isSubmitting}
          className={cn(
            "h-11 rounded-xl bg-white dark:bg-white/5 border-gray-200 dark:border-gray-200/10",
            errors.websites && "border-destructive",
          )}
          {...register("websites")}
        />
        <AnimatePresence>
          {errors.websites && (
            <motion.div
              key="websites-error"
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="overflow-hidden"
            >
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {errors.websites.message}
                  {!errors.websites.message?.includes("Invalid website") && (
                    <span className="block text-sm text-muted-foreground mt-1">
                      To connect your social accounts, please go to{" "}
                      <Link href="/settings" className="text-primary underline font-medium">
                        Settings Page
                      </Link>
                    </span>
                  )}
                </AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Logo and Banner Images */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Logo Image */}
        <div className="space-y-2 xl:col-span-1">
          <Label className="font-medium text-foreground">Logo Image</Label>
          <div
            role="button"
            tabIndex={0}
            onClick={() => !isSubmitting && document.getElementById("brand-logo-input")?.click()}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !isSubmitting) {
                e.preventDefault();
                document.getElementById("brand-logo-input")?.click();
              }
            }}
            className={cn(
              "relative h-32 rounded-xl border-2 border-dashed overflow-hidden cursor-pointer transition-all",
              logoPreviewUrl ? "border-primary/30" : "border-gray-200 dark:border-gray-200/10 hover:border-gray-300",
              isSubmitting && "opacity-50 cursor-not-allowed",
            )}
          >
            {logoPreviewUrl ? (
              <Image src={logoPreviewUrl} alt="Brand logo" fill className="object-contain" unoptimized />
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-2 p-4 text-muted-foreground">
                <Upload className="w-8 h-8" />
                <div className="text-center">
                  <p className="text-sm">Click to upload logo</p>
                  <p className="text-xs mt-1">JPG, PNG, WebP (Max 100MB)</p>
                </div>
              </div>
            )}
          </div>
          <input
            id="brand-logo-input"
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            onChange={onLogoFileChange}
            disabled={isSubmitting}
          />
        </div>

        {/* Banner Image */}
        <div className="space-y-2 xl:col-span-3">
          <Label className="font-medium text-foreground">Banner Image</Label>
          <div
            role="button"
            tabIndex={0}
            onClick={() => !isSubmitting && document.getElementById("brand-banner-input")?.click()}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !isSubmitting) {
                e.preventDefault();
                document.getElementById("brand-banner-input")?.click();
              }
            }}
            className={cn(
              "relative h-32 rounded-xl border-2 border-dashed overflow-hidden cursor-pointer transition-all",
              bannerPreviewUrl ? "border-primary/30" : "border-gray-200 dark:border-gray-200/10 hover:border-gray-300",
              isSubmitting && "opacity-50 cursor-not-allowed",
            )}
          >
            {bannerPreviewUrl ? (
              <Image src={bannerPreviewUrl} alt="Brand banner" fill className="object-cover" unoptimized />
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-2 p-4 text-muted-foreground">
                <ImageIcon className="w-8 h-8" />
                <div className="text-center">
                  <p className="text-sm">Click to upload banner</p>
                  <p className="text-xs mt-1">JPG, PNG, WebP (Max 100MB)</p>
                </div>
              </div>
            )}
          </div>
          <input
            id="brand-banner-input"
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            onChange={onBannerFileChange}
            disabled={isSubmitting}
          />
        </div>
      </div>
    </>
  );
}
