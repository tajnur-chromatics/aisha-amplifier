"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { uploadImageToCloudinary, validateImageFile } from "@/components/common/image-uploader/utils";
import type { Brand } from "@/features/brand/types";
import { AutonomyType, CommentReplyPreference } from "@/features/brand/types";
import { CATEGORIES, type Category } from "@/features/brand/types/brand-configuration.types";
import { DEFAULT_DETECTION_SETTINGS } from "@/features/brand/utils/constants/brand-configuration.constants";
import {
  type BrandConfigurationFormValues,
  brandConfigurationSchema,
} from "@/features/brand/validation/brand-configuration.schema";
import { appendProtocolIfMissing } from "@/lib/url-utils";

// ============================================================================
// Helpers
// ============================================================================

/**
 * Maps a Brand entity from the API to form field values.
 * Handles category parsing (known category vs custom "Others"),
 * comma-separated topic strings → arrays, and null-safe defaults.
 */
function mapBrandToFormValues(brand: Brand): BrandConfigurationFormValues {
  const brandCategory = brand.categories || "";
  const isKnownCategory = (CATEGORIES as readonly string[]).includes(brandCategory);

  return {
    brandName: brand.name || "",
    selectedCategory: isKnownCategory ? (brandCategory as Category) : brandCategory ? "Others" : null,
    customCategory: isKnownCategory ? "" : brandCategory,
    description: brand.description || "",
    targetAudience: brand.targetAudience || "",
    websites: (brand.websites || "").replace(/^https?:\/\//, ""),

    autonomyType: (brand.autonomyType as AutonomyType) ?? AutonomyType.SemiAutomatic,
    maxDailyPosts: brand.maxDailyPosts ?? 5,
    brandVoice: brand.brandVoice || "",
    creativityRange: brand.creativityRange ?? 0,
    riskSensitivity: brand.riskSensitivity ?? 50,

    commentReplyPreference:
      (brand.commentReplyPreference as CommentReplyPreference) ?? CommentReplyPreference.ReplyToMeaningful,

    sensitiveTopics: brand.sensitiveTopics ? brand.sensitiveTopics.split(",").filter(Boolean) : [],
    forbiddenTopics: brand.forbiddenTopics ? brand.forbiddenTopics.split(",").filter(Boolean) : [],

    detectOffensiveLanguage: brand.detectOffensiveLanguage ?? DEFAULT_DETECTION_SETTINGS.detectOffensiveLanguage,
    detectViolence: brand.detectViolence ?? DEFAULT_DETECTION_SETTINGS.detectViolence,
    detectHateSpeech: brand.detectHateSpeech ?? DEFAULT_DETECTION_SETTINGS.detectHateSpeech,
    detectMisinformation: brand.detectMisinformation ?? DEFAULT_DETECTION_SETTINGS.detectMisinformation,
    detectPoliticalBias: brand.detectPoliticalBias ?? DEFAULT_DETECTION_SETTINGS.detectPoliticalBias,
    detectSensitivePersonalInfo:
      brand.detectSensitivePersonalInfo ?? DEFAULT_DETECTION_SETTINGS.detectSensitivePersonalInfo,
  };
}

/**
 * Resolves the final category value from form state.
 * When "Others" is selected, uses the custom text input instead.
 */
export function getFinalCategory(values: BrandConfigurationFormValues): string | null {
  return values.selectedCategory === "Others" ? values.customCategory.trim() : values.selectedCategory;
}

// ============================================================================
// Hook
// ============================================================================

interface UseBrandConfigurationFormParams {
  brand: Brand;
  onSubmit: (data: Omit<import("@/features/brand/types").UpdateBrandRequest, "brandId">) => Promise<void>;
  isExternalLoading?: boolean;
  hideBasicInfo?: boolean;
}

export function useBrandConfigurationForm({
  brand,
  onSubmit,
  isExternalLoading,
  hideBasicInfo,
}: UseBrandConfigurationFormParams) {
  const form = useForm<BrandConfigurationFormValues>({
    resolver: zodResolver(brandConfigurationSchema),
    defaultValues: mapBrandToFormValues(brand),
  });

  // Re-initialize when brand data changes (e.g. React Query cache update)
  useEffect(() => {
    form.reset(mapBrandToFormValues(brand));
    // Also sync image previews since they're outside the form
    setLogoPreviewUrl(brand.logoUrl || null);
    setBannerPreviewUrl(brand.bannerMediaUrls || null);
  }, [brand, form]);

  // --- Non-form state: image uploads + UI toggle ---
  // File objects live in refs — they're not serializable and only needed at upload time
  const logoFileRef = useRef<File | null>(null);
  const bannerFileRef = useRef<File | null>(null);

  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(brand.logoUrl || null);
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string | null>(brand.bannerMediaUrls || null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const [isCardOpen, setIsCardOpen] = useState(true);

  const toggleCard = useCallback(() => setIsCardOpen((prev) => !prev), []);

  // --- Image handlers ---

  const handleLogoFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await validateImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
      logoFileRef.current = file;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid image file";
      toast.error(message);
      logoFileRef.current = null;
    }
  }, []);

  const handleBannerFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await validateImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
      bannerFileRef.current = file;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid image file";
      toast.error(message);
      bannerFileRef.current = null;
    }
  }, []);

  // --- Computed ---

  const isSubmitting = !!isExternalLoading || isUploadingLogo || isUploadingBanner;

  // --- Submit ---

  const handleSave = form.handleSubmit(async (values) => {
    // Zod already validated required fields — no manual toast.error needed
    const finalCategory = getFinalCategory(values);

    try {
      let logoUrl = brand.logoUrl || undefined;
      let bannerMediaUrls = brand.bannerMediaUrls || undefined;

      if (!hideBasicInfo) {
        if (logoFileRef.current) {
          setIsUploadingLogo(true);
          logoUrl = await uploadImageToCloudinary(logoFileRef.current);
        } else if (!logoPreviewUrl) {
          logoUrl = undefined;
        }

        if (bannerFileRef.current) {
          setIsUploadingBanner(true);
          bannerMediaUrls = await uploadImageToCloudinary(bannerFileRef.current);
        } else if (!bannerPreviewUrl) {
          bannerMediaUrls = undefined;
        }
      }

      await onSubmit({
        name: hideBasicInfo ? brand.name : values.brandName.trim(),
        categories: finalCategory || undefined,
        description: values.description.trim() || undefined,
        logoUrl,
        bannerMediaUrls,
        websites: hideBasicInfo ? brand.websites || undefined : appendProtocolIfMissing(values.websites) || undefined,
        targetAudience: values.targetAudience.trim() || undefined,
        autonomyType: values.autonomyType,
        maxDailyPosts: values.maxDailyPosts,
        brandVoice: values.brandVoice || undefined,
        creativityRange: values.creativityRange,
        riskSensitivity: values.riskSensitivity,
        sensitiveTopics: values.sensitiveTopics.join(","),
        forbiddenTopics: values.forbiddenTopics.join(","),
        detectOffensiveLanguage: values.detectOffensiveLanguage,
        detectViolence: values.detectViolence,
        detectHateSpeech: values.detectHateSpeech,
        detectMisinformation: values.detectMisinformation,
        detectPoliticalBias: values.detectPoliticalBias,
        detectSensitivePersonalInfo: values.detectSensitivePersonalInfo,
        commentReplyPreference: values.commentReplyPreference,
      });

      logoFileRef.current = null;
      bannerFileRef.current = null;
    } catch {
      // Error is handled by the parent
    } finally {
      setIsUploadingLogo(false);
      setIsUploadingBanner(false);
    }
  });

  return {
    form,
    isCardOpen,
    toggleCard,
    isSubmitting,
    logoPreviewUrl,
    bannerPreviewUrl,
    handleLogoFileChange,
    handleBannerFileChange,
    handleSave,
  };
}
