"use client";

import { useBrandSetup } from "@/context/brand-setup-context";
import { CompletionStep } from "@/features/brand-setup/components/completion-step";

export default function OnboardingBrandVoicePage() {
  const { wantsMultipleBrands } = useBrandSetup();

  return <CompletionStep wantsMultipleBrands={wantsMultipleBrands} />;
}
