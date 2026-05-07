"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { InputWithPrefix } from "@/components/ui/input-with-prefix";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/auth/auth-context";
import { useBrandSetup } from "@/context/brand-setup-context";
import { useBrandSetupTransition } from "@/context/brand-setup-transition-context";
import { BrandCreationLoading } from "@/features/brand/components/brand-creation-loading";
import { ExistingBrandInfo } from "@/features/brand/components/existing-brand-info";
import { useBrand, useCreateBrand, useUpdateBrand } from "@/features/brand/hooks";
import { getBrandById } from "@/features/brand/services/brand.service";
import { DUPLICATE_BRAND_MESSAGE } from "@/features/brand/utils/brand-error";
import { WebsiteAnalysisReport } from "@/features/brand-setup/components/website-analysis-report";
import { getPreviousPathForFlow } from "@/features/brand-setup/config/brand-setup-steps";
import { BottomActionButtons } from "@/features/onboarding/components/bottom-action-buttons";
import { OnboardingPageHeader } from "@/features/onboarding/components/onboarding-page-header";
import { ApiOnboardingStep } from "@/features/onboarding/config/onboarding-config";
import { appendProtocolIfMissing, containsSocialDomain, isValidURL } from "@/lib/url-utils";
import { cn } from "@/lib/utils";

export function BrandStep() {
  const [brandName, setBrandName] = useState("");
  const [brandWebsite, setBrandWebsite] = useState("");
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isWaitingForProfile, setIsWaitingForProfile] = useState(false);
  const [showAnalysisReport, setShowAnalysisReport] = useState(false);

  const pathname = usePathname();
  const queryClient = useQueryClient();

  const { user } = useAuth();
  const { navigateWithTransition } = useBrandSetupTransition();
  const { completeStep, setBrandId, brandId, steps, currentStep, flowType } = useBrandSetup();
  const {
    mutateAsync: createBrand,
    isLoading: isCreating,
    isError: isCreateError,
    isDuplicateError,
    errorMessage: createErrorMessage,
    reset: resetCreateMutation,
  } = useCreateBrand();
  const {
    mutateAsync: updateBrand,
    isLoading: isUpdating,
    isError: isUpdateError,
    isDuplicateError: isUpdateDuplicateError,
    errorMessage: updateErrorMessage,
    reset: resetUpdateMutation,
  } = useUpdateBrand();
  const { data: existingBrand, isLoading: isFetchingBrand } = useBrand(brandId ? Number(brandId) : undefined);

  // Poll for brand profile after brand creation with a website
  const timedOutRef = useRef(false);
  const { data: polledBrand } = useQuery({
    queryKey: ["brand-profile-poll", brandId],
    queryFn: () => getBrandById(brandId!),
    enabled: isWaitingForProfile && !!brandId,
    refetchInterval: (query) => (query.state.data?.brandProfile || timedOutRef.current ? false : 3000),
  });

  const isLoading = isCreating || isUpdating || isFetchingBrand || isWaitingForProfile;

  // Find next step path
  const nextStep = steps.find((s) => s.step === currentStep + 1);
  const nextPath = nextStep?.path ?? steps[steps.length - 1].path;

  useEffect(() => {
    if (existingBrand) {
      setBrandName(existingBrand.name || "");
      setBrandWebsite(existingBrand.websites || "");
    }
  }, [existingBrand]);

  // Show analysis report once brand profile is ready (or timed out)
  useEffect(() => {
    if (isWaitingForProfile && (polledBrand?.brandProfile || timedOutRef.current)) {
      setIsWaitingForProfile(false);
      setShowAnalysisReport(true);
    }
  }, [isWaitingForProfile, polledBrand?.brandProfile]);

  const hasDuplicateError = isDuplicateError || isUpdateDuplicateError;
  const hasMutationError = isCreateError || isUpdateError;
  const mutationErrorMessage = createErrorMessage || updateErrorMessage;

  const clearMutationErrors = () => {
    if (isCreateError) resetCreateMutation();
    if (isUpdateError) resetUpdateMutation();
  };

  const isWebsiteValid = !brandWebsite.trim() || isValidURL(brandWebsite);
  const isSocialDomain = containsSocialDomain(brandWebsite);
  const isValid = !!brandName.trim() && isWebsiteValid && !isSocialDomain;

  const isBrandNameEmpty = !brandName.trim();
  const showBrandNameError = hasAttemptedSubmit && isBrandNameEmpty;
  const showWebsiteError = hasAttemptedSubmit && !isWebsiteValid;
  // Show social domain error immediately (not just after submit attempt) for better UX
  const showSocialDomainError = isSocialDomain;

  const handleContinue = async () => {
    setHasAttemptedSubmit(true);
    if (!isValid) return;

    try {
      const payload = {
        name: brandName.trim(),
        categories: undefined,
        websites: appendProtocolIfMissing(brandWebsite) || undefined,
      };

      if (brandId) {
        if (isCreateError) resetCreateMutation();
        await updateBrand({
          brandId: Number(brandId),
          ...payload,
        });
      } else {
        if (isUpdateError) resetUpdateMutation();
        const response = await createBrand(payload);
        setBrandId(response.id);

        // Manually updating the onboardingStep
        if (user && flowType === "onboarding") {
          queryClient.setQueryData(["currentUser"], {
            ...user,
            onboardingStep: ApiOnboardingStep.PLATFORM,
          });
        }
      }

      completeStep(currentStep);

      if (brandWebsite.trim()) {
        setIsWaitingForProfile(true);
        // Timeout after 60s - navigate anyway
        setTimeout(() => {
          timedOutRef.current = true;
        }, 60_000);
      } else {
        navigateWithTransition(nextPath);
      }
    } catch {
      // Error is handled by the hook with toast
    }
  };

  const handlePrevious = () => {
    navigateWithTransition(getPreviousPathForFlow(pathname ?? "", steps));
  };

  if (showAnalysisReport) {
    return <WebsiteAnalysisReport nextPath={nextPath} />;
  }

  return (
    <div className="min-h-full">
      <AnimatePresence>{isLoading && <BrandCreationLoading />}</AnimatePresence>
      <div className={cn({ "opacity-50 pointer-events-none": isLoading })}>
        <AnimatePresence mode="wait">{existingBrand && <ExistingBrandInfo brand={existingBrand} />}</AnimatePresence>

        {!existingBrand && (
          <OnboardingPageHeader
            title="Create your brand"
            description="A brand represents one business or identity across platforms."
            align="left"
          />
        )}

        <div className="space-y-6 mt-8">
          {/* Brand Name */}
          <div className="space-y-2">
            <Label htmlFor="brandName">
              Brand Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="brandName"
              data-testid="brand-name-input"
              placeholder="Enter your brand name"
              value={brandName}
              onChange={(e) => {
                setBrandName(e.target.value);
                if (hasDuplicateError) clearMutationErrors();
              }}
              className={cn(
                "h-12 rounded-xl border-gray-200 dark:border-white/10 bg-[#F7F7F7] dark:bg-white/10 text-foreground hover:border-gray-300",
                (showBrandNameError || hasMutationError) && "border-destructive",
              )}
            />
            {showBrandNameError && <p className="text-sm text-destructive">Brand name is required</p>}
            {hasMutationError && (
              <Alert variant="destructive" data-testid="brand-error-alert">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {hasDuplicateError ? DUPLICATE_BRAND_MESSAGE : mutationErrorMessage}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Brand Website */}
          <div className="space-y-2">
            <Label htmlFor="brandWebsite">Brand Website (optional)</Label>
            <InputWithPrefix
              prefix="https://"
              id="brandWebsite"
              data-testid="brand-website-input"
              placeholder="mybrand.com"
              value={brandWebsite}
              onChange={(e) => setBrandWebsite(e.target.value)}
              className={cn(
                "h-12 rounded-xl border-gray-200 dark:border-white/10 bg-[#F7F7F7] dark:bg-white/10 text-foreground hover:border-gray-300",
                showWebsiteError && "border-destructive",
              )}
            />
            {showWebsiteError && <p className="text-sm text-destructive">Please enter a valid website URL</p>}
            <AnimatePresence>
              {showSocialDomainError && (
                <motion.div
                  key="social-domain-error"
                  initial={{ opacity: 0, height: 0, y: -10 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -10 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <Alert variant="destructive" className="mt-2">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      You can connect your social media accounts in the next step. Please enter your brand's marketing
                      or managing website instead.
                    </AlertDescription>
                  </Alert>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer Buttons */}
        <BottomActionButtons
          handlePrevious={handlePrevious}
          handleContinue={handleContinue}
          isValid={isValid}
          isLoading={isLoading}
          hidePrevious={!!brandId || currentStep === 1}
        />
      </div>
    </div>
  );
}
