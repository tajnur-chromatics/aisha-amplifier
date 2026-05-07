"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import OnboardingLayout from "@/features/social-studio/facebook-instagram/components/onboarding-layout";
import SettingsSidebar from "./settings-sidebar";
import TargetAudienceSection from "./sections/target-audience-section";
import PromptCustomizationSection from "./sections/prompt-customization-section";
import GuardrailsSafetySection from "./sections/guardrails-safety-section";
import PersonaSection from "./sections/persona-section";

export default function AiSettingsContainer() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [currentSection, setCurrentSection] = useState(
    searchParams.get("section") || "audience"
  );

  // Update URL when section changes
  useEffect(() => {
    const section = searchParams.get("section") || "audience";
    setCurrentSection(section);
  }, [searchParams]);

  const handleSectionClick = (section: string) => {
    setCurrentSection(section);
    // Update URL without full page reload
    const params = new URLSearchParams(searchParams);
    params.set("section", section);
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const renderSectionContent = () => {
    switch (currentSection) {
      case "audience":
        return <TargetAudienceSection />;
      case "prompts":
        return <PromptCustomizationSection />;
      case "persona":
        return <PersonaSection />;
      case "safety":
        return <GuardrailsSafetySection />;
      default:
        return <TargetAudienceSection />;
    }
  };

  return (
    <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6">
      {/* Header */}
      <div className="text-center px-4 mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2">
          AI Assistant Settings
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Configure your AI assistant behavior, safety settings, and target
          audiences for personalized content generation.
        </p>
      </div>

      {/* Two-Column Layout */}
      <OnboardingLayout
        sidebar={
          <SettingsSidebar
            currentSection={currentSection}
            onSectionClick={handleSectionClick}
          />
        }
        content={
          <div className="w-full">
            {/* Section Content */}
            <div className="w-full">{renderSectionContent()}</div>
          </div>
        }
      />
    </div>
  );
}
