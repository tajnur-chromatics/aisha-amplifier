"use client";

import { useEffect, useRef, useState } from "react";
import { BrandConfigurationSkeleton } from "@/features/brand-settings/components/skeletons/brand-configuration-skeleton";
import { PagesSkeleton } from "@/features/brand-settings/components/skeletons/pages-skeleton";
import { PreferencesSkeleton } from "@/features/brand-settings/components/skeletons/preferences-skeleton";
import { useBrandSettings } from "@/features/brand-settings/hooks/use-brand-settings";
import { useShowAiTraining } from "@/hooks/use-show-ai-training";
import BrandSettingsLayout from "./brand-settings-layout";
import SidebarNavigation from "./sidebar-navigation";
import BrandConfiguration from "./steps/brand-configuration";
import Pages from "./steps/pages";
import Preferences from "./steps/preferences";

function getSkeletonForStep(step: number) {
  switch (step) {
    case 1:
      return <BrandConfigurationSkeleton />;
    case 2:
      return <PagesSkeleton />;
    case 3:
      return <PreferencesSkeleton />;
    default:
      return <BrandConfigurationSkeleton />;
  }
}

export default function BrandSettingsContainer() {
  const { currentStep, navigateToStep } = useBrandSettings();
  const showAiTraining = useShowAiTraining();
  const [showSkeleton, setShowSkeleton] = useState(false);
  const prevStepRef = useRef(currentStep);

  useEffect(() => {
    if (currentStep === prevStepRef.current) return;
    prevStepRef.current = currentStep;
    setShowSkeleton(true);
    const timeout = setTimeout(() => setShowSkeleton(false), 300);
    return () => clearTimeout(timeout);
  }, [currentStep]);

  const renderStepContent = () => {
    if (showSkeleton) {
      return getSkeletonForStep(currentStep);
    }

    switch (currentStep) {
      case 1:
        return <BrandConfiguration />;
      case 2:
        return <Pages />;
      case 3:
        return <Preferences />;
      default:
        return <BrandConfiguration />;
    }
  };

  return (
    <div className="container mx-auto sm:px-4 md:px-6 py-4 sm:py-6">
      {/* Header */}
      <div className="text-center mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2">Brand Settings</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          {showAiTraining
            ? "Configure your brand identity, preferences, and AI training settings."
            : "Configure your brand identity, preferences, and AI settings."}
        </p>
      </div>

      {/* Two-Column Layout */}
      <BrandSettingsLayout
        sidebar={<SidebarNavigation currentStep={currentStep} onStepClick={navigateToStep} />}
        content={
          <div className="w-full">
            {/* Step Content */}
            <div className="w-full">{renderStepContent()}</div>
          </div>
        }
      />
    </div>
  );
}
