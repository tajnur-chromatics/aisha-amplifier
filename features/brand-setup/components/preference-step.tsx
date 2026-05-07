"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import { usePathname } from "next/navigation";
import DoubleArrow from "@/assets/icons/onboarding/double-arrow";
import { Button } from "@/components/ui/button";
import { useBrandSetup } from "@/context/brand-setup-context";
import { useBrandSetupTransition } from "@/context/brand-setup-transition-context";
import { BrandConfigurationForm } from "@/features/brand/components/brand-configuration-form";
import { useBrand, useUpdateBrand } from "@/features/brand/hooks";
import { UpdateBrandRequest } from "@/features/brand/types";
import { getPreviousPathForFlow } from "@/features/brand-setup/config/brand-setup-steps";
import { DASHBOARD_QUERY_KEYS } from "@/features/dashboard/utils/constants";
import { OnboardingPageHeader } from "@/features/onboarding/components/onboarding-page-header";
import { analyzeBrandData } from "@/features/social/collected-posts/services/collected-posts.service";

export function PreferenceStep() {
  const pathname = usePathname();

  const queryClient = useQueryClient();
  const { navigateWithTransition } = useBrandSetupTransition();
  const { completeStep, brandId, steps, currentStep } = useBrandSetup();

  const { data: brand, isFetched } = useBrand(brandId ?? undefined);

  const updateBrand = useUpdateBrand();

  const nextStep = steps.find((s) => s.step === currentStep + 1);
  const nextPath = nextStep?.path ?? steps[steps.length - 1].path;

  const handleSubmit = async (data: Omit<UpdateBrandRequest, "brandId">) => {
    if (!brandId) return;

    try {
      await updateBrand.mutateAsync({
        ...data,
        brandId,
      });

      await analyzeBrandData(brandId);

      await Promise.all(DASHBOARD_QUERY_KEYS.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));

      completeStep(currentStep);
      navigateWithTransition(nextPath);
    } catch {
      // Error is handled by the hook with toast
    }
  };

  const handlePrevious = () => {
    navigateWithTransition(getPreviousPathForFlow(pathname ?? "", steps));
  };

  if (!brand) {
    return (
      <>
        <OnboardingPageHeader
          title="How should Aisha work for you?"
          description="Set your preferred level of AI assistance."
          align="left"
        />
        {!isFetched ? (
          <div className="mt-8 space-y-6 animate-pulse">
            <div className="p-4 rounded-xl bg-[#F7F7F7] dark:bg-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted" />
                <div className="space-y-2">
                  <div className="h-4 w-28 rounded bg-muted" />
                  <div className="h-3 w-20 rounded bg-muted" />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-24 rounded bg-muted" />
              <div className="flex gap-2 flex-wrap">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-9 w-24 rounded-full bg-muted" />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-32 rounded bg-muted" />
              <div className="h-24 rounded-xl bg-muted" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-20 rounded bg-muted" />
              <div className="flex gap-2 flex-wrap">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 w-36 rounded-xl bg-muted" />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 p-8 border border-dashed border-muted-foreground/30 rounded-2xl text-center">
            <p className="text-muted-foreground">No brand found. Please create a brand first.</p>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <OnboardingPageHeader
        title="How should Aisha work for you?"
        description="Set your preferred level of AI assistance."
        align="left"
      />
      <div className="pb-20">
        <BrandConfigurationForm
          brand={brand}
          onSubmit={handleSubmit}
          hideBasicInfo
          isExternalLoading={updateBrand.isLoading}
          renderFooter={({ isSubmitting, handleSubmit: onSave }) => (
            <div
              className="fixed bottom-0 right-0 z-10 bg-gradient-to-t from-background from-60% to-transparent pt-12 pb-6 px-4 transition-[left] duration-300 ease-in-out"
              style={{ left: "var(--fixed-left-offset, 0px)" }}
            >
              <div className="flex gap-3 max-w-2xl mx-auto">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={isSubmitting}
                  className="h-12 px-6 rounded-xl border-gray-200"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>
                <Button onClick={onSave} disabled={isSubmitting} className="flex-1 h-12 rounded-xl hover:opacity-90">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      Save & Continue
                      <DoubleArrow className="w-3 h-3 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        />
      </div>
    </>
  );
}
