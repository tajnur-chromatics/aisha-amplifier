"use client";

import { Loader2 } from "lucide-react";
import OnboardingLayout from "@/features/social-studio/facebook-instagram/components/onboarding-layout";
import TikTokSidebarNavigation from "./tiktok-sidebar-navigation";
import { useTikTokOnboarding } from "@/features/social-connections/tiktok/hooks/use-tiktok-onboarding";
import ConnectAccount from "./steps/connect-account";
import CollectData from "./steps/collect-data";

export default function TikTokOnboardingContainer() {
  const {
    currentStep,
    navigateToStep,
    goToNextStep,
    goToPreviousStep,
    canAccessStep,
    isConnected,
    isLoadingConnection,
    connectionStatus,
    handleConnect,
    isAuthenticating,
    expiryStatus,
  } = useTikTokOnboarding();

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <ConnectAccount
            onConnect={handleConnect}
            onNext={goToNextStep}
            isConnecting={isAuthenticating || isLoadingConnection}
            isConnected={isConnected}
            connectionStatus={connectionStatus}
            expiryStatus={expiryStatus}
          />
        );
      case 2:
        return <CollectData onBack={goToPreviousStep} />;
      default:
        return null;
    }
  };

  if (isLoadingConnection) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6">
      {/* Header */}
      <div className="text-center px-4 mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2">
          Social Studio
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Connect your social media accounts to create on-brand content tailored
          to your audience.
        </p>
      </div>

      {/* Two-Column Layout */}
      <OnboardingLayout
        sidebar={
          <TikTokSidebarNavigation
            currentStep={currentStep}
            onStepClick={navigateToStep}
            canAccessStep={canAccessStep}
          />
        }
        content={
          <div className="w-full">
            <div className="w-full">{renderStepContent()}</div>
          </div>
        }
      />
    </div>
  );
}
