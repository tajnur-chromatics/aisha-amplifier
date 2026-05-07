import type { ReactNode } from "react";
import type { Brand, UpdateBrandRequest } from "./index";

// ============================================================================
// Source-of-truth arrays — live here (not in constants/) because both
// the Zod schema and constants file import them. Keeping them in constants/
// would create a circular dependency: constants → types → constants.
// ============================================================================

export const CATEGORIES = [
  "Fashion",
  "E-Commerce",
  "Creator",
  "SaaS",
  "Food & Beverage",
  "Health & Wellness",
  "Technology",
  "Entertainment",
  "Education",
  "Others",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CONTENT_GUARDRAIL_KEYS = [
  "detectOffensiveLanguage",
  "detectViolence",
  "detectHateSpeech",
  "detectMisinformation",
  "detectPoliticalBias",
  "detectSensitivePersonalInfo",
] as const;

export type GuardrailKey = (typeof CONTENT_GUARDRAIL_KEYS)[number];

// ============================================================================
// Component Props
// ============================================================================

export interface BrandConfigurationFormProps {
  brand: Brand;
  onSubmit: (data: Omit<UpdateBrandRequest, "brandId">) => Promise<void>;
  isExternalLoading?: boolean;
  hideBasicInfo?: boolean;
  duplicateError?: boolean;
  onDuplicateErrorClear?: () => void;
  renderFooter: (props: { isSubmitting: boolean; handleSubmit: () => void }) => ReactNode;
}

export interface BrandCardHeaderProps {
  logoPreviewUrl: string | null;
  brandName: string;
  fallbackName: string;
  category: string | null;
  fallbackCategory: string;
  isCardOpen: boolean;
  onToggle: () => void;
}

// Image state lives outside RHF (File objects aren't serializable), so passed as explicit props
export interface BasicInfoSectionProps {
  isSubmitting: boolean;
  logoPreviewUrl: string | null;
  bannerPreviewUrl: string | null;
  onLogoFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBannerFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  duplicateError?: boolean;
  onDuplicateErrorClear?: () => void;
}

export interface BrandVoiceSectionProps {
  isSubmitting: boolean;
  showCategoryAndDescription?: boolean;
  brandId?: number | null;
}

export interface AiSettingsSectionProps {
  isSubmitting: boolean;
}

export interface ContentGuardrailsSectionProps {
  isSubmitting: boolean;
}
