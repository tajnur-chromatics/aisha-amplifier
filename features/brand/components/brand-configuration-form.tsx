"use client";

import { Form } from "@/components/ui/form";
import { getFinalCategory, useBrandConfigurationForm } from "@/features/brand/hooks/use-brand-configuration-form";
import type { BrandConfigurationFormProps } from "@/features/brand/types/brand-configuration.types";
import { AiSettingsSection } from "./brand-configuration/ai-settings-section";
import { BasicInfoSection } from "./brand-configuration/basic-info-section";
import { BrandCardHeader } from "./brand-configuration/brand-card-header";
import { BrandVoiceSection } from "./brand-configuration/brand-voice-section";
import { ContentGuardrailsSection } from "./brand-configuration/content-guardrails-section";

export function BrandConfigurationForm({
  brand,
  onSubmit,
  isExternalLoading,
  hideBasicInfo,
  duplicateError,
  onDuplicateErrorClear,
  renderFooter,
}: BrandConfigurationFormProps) {
  const {
    form,
    isCardOpen,
    toggleCard,
    isSubmitting,
    logoPreviewUrl,
    bannerPreviewUrl,
    handleLogoFileChange,
    handleBannerFileChange,
    handleSave,
  } = useBrandConfigurationForm({
    brand,
    onSubmit,
    isExternalLoading,
    hideBasicInfo,
  });

  const brandName = form.watch("brandName");
  const finalCategory = getFinalCategory(form.getValues());

  return (
    <Form {...form}>
      <div>
        {/* Main Card */}
        <div className="rounded-xl bg-[#F7F7F7] dark:bg-white/5 overflow-hidden border border-primary/30">
          <BrandCardHeader
            logoPreviewUrl={logoPreviewUrl}
            brandName={brandName}
            fallbackName={brand.name}
            category={finalCategory}
            fallbackCategory={brand.categories}
            isCardOpen={isCardOpen}
            onToggle={toggleCard}
          />

          {isCardOpen && (
            <div className="p-4 pt-0 space-y-6">
              {!hideBasicInfo && (
                <BasicInfoSection
                  isSubmitting={isSubmitting}
                  logoPreviewUrl={logoPreviewUrl}
                  bannerPreviewUrl={bannerPreviewUrl}
                  onLogoFileChange={handleLogoFileChange}
                  onBannerFileChange={handleBannerFileChange}
                  duplicateError={duplicateError}
                  onDuplicateErrorClear={onDuplicateErrorClear}
                />
              )}

              <BrandVoiceSection
                isSubmitting={isSubmitting}
                showCategoryAndDescription={hideBasicInfo}
                brandId={brand.brandId}
              />
              <AiSettingsSection isSubmitting={isSubmitting} />
              <ContentGuardrailsSection isSubmitting={isSubmitting} />
            </div>
          )}
        </div>

        {/* Footer */}
        {renderFooter({ isSubmitting, handleSubmit: handleSave })}
      </div>
    </Form>
  );
}
