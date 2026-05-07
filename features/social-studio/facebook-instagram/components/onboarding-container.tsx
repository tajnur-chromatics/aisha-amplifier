"use client";

import { useFacebookInstagramOnboarding } from "@/features/social-studio/facebook-instagram/hooks/use-facebook-instagram-onboarding";
import { FacebookPrerequisitesModal } from "@/features/social-connections/facebook/components/facebook-prerequisites-modal";
import OnboardingLayout from "./onboarding-layout";
import SidebarNavigation from "./sidebar-navigation";
import CollectData from "./steps/collect-data";
import ConfigurePreferences from "./steps/configure-preferences";
import ConnectAccount from "./steps/connect-account";
import ConnectPage from "./steps/connect-page";

export default function FacebookInstagramOnboardingContainer() {
  const {
    currentStep,
    navigateToStep,
    goToNextStep,
    canAccessStep,
    isConnected,
    isLoadingConnection,
    handleConnectAccount,
    handleProceedWithFacebookAuth,
    prerequisitesModal,
    isAuthenticating,
  } = useFacebookInstagramOnboarding();

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <ConnectAccount
            onConnect={handleConnectAccount}
            onNext={goToNextStep}
            isConnecting={isAuthenticating || isLoadingConnection}
            isConnected={isConnected}
          />
        );
      case 2:
        return <ConnectPage onNext={goToNextStep} />;
      case 3:
        return <ConfigurePreferences onNext={goToNextStep} />;
      case 4:
        return <CollectData />;
      default:
        return null;
    }
  };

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
          <SidebarNavigation
            currentStep={currentStep}
            onStepClick={navigateToStep}
            canAccessStep={canAccessStep}
          />
        }
        content={
          <div className="w-full">
            {/* Step Content */}
            <div className="w-full">{renderStepContent()}</div>
          </div>
        }
      />

      {/* Prerequisites Modal */}
      <FacebookPrerequisitesModal
        isOpen={prerequisitesModal.isModalOpen}
        onClose={prerequisitesModal.closeModal}
        onProceed={handleProceedWithFacebookAuth}
      />
    </div>
  );
}
