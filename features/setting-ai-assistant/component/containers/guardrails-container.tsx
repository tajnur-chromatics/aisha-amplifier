"use client";

import { useRouter } from "next/navigation";
import { ScrollArea } from "@/components/ui/scroll-area";
import { OnboardingNavButtons } from "../onboarding-buttons";
import SettingGuardrails from "../setting-guardrails";

export function GuardrailsContainer() {
  const router = useRouter();

  const handleNext = () => {
    router.push("/dashboard");
  };
  return (
    <div className="flex flex-col md:grid md:grid-cols-2 gap-4 md:h-[calc(100vh-300px)]">
      {/* Left Side - Fixed Header and Footer */}
      <div className="flex flex-col justify-between">
        {/* Top Content */}
        <div className="mb-6 md:mb-0">
          <h1 className="text-2xl font-semibold mb-2">
            Set AI guardrails & safety rules
          </h1>
          <p className="text-sm text-muted-foreground">
            Set safety rules and approval workflows to ensure all AI-generated
            content meets your brand standards.
          </p>
        </div>

        {/* Bottom Buttons - Hidden on mobile, shown on desktop at bottom */}
        <div className="hidden md:block w-full">
          <OnboardingNavButtons
            backHref="/setting-ai-assistant/ai-customization"
            skipHref="/dashboard"
            showContinue={false}
          />
        </div>
      </div>

      {/* Right Side - Scrollable Content */}
      <div className="md:overflow-hidden">
        <ScrollArea className="h-full rounded-2xl [&>div>div]:!block">
          <SettingGuardrails onNext={handleNext} />
        </ScrollArea>
      </div>

      {/* Mobile Buttons - Shown only on mobile at bottom */}
      <div className="md:hidden w-full mt-6 pb-5">
        <OnboardingNavButtons
          backHref="/setting-ai-assistant/ai-customization"
          skipHref="/dashboard"
          showContinue={false}
        />
      </div>
    </div>
  );
}
