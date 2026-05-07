"use client";

import { useRouter } from "next/navigation";
import { ScrollArea } from "@/components/ui/scroll-area";
import { OnboardingNavButtons } from "../onboarding-buttons";
import SettingCustomizationPreference from "../setting-customization-preference";

export function AiCustomizationContainer() {
  const router = useRouter();

  const handleNext = () => {
    router.push("/setting-ai-assistant/guardrails");
  };
  return (
    <div className="flex flex-col md:grid md:grid-cols-2 gap-4 md:h-[calc(100vh-300px)]">
      {/* Left Side - Fixed Header and Footer */}
      <div className="flex flex-col justify-between">
        {/* Top Content */}
        <div className="mb-6 md:mb-0">
          <h1 className="text-2xl font-semibold mb-2">
            Customize your AI content style
          </h1>
          <p className="text-sm text-muted-foreground">
            Define your brand voice so the AI creates content that sounds
            exactly like you.
          </p>
        </div>

        {/* Bottom Buttons - Hidden on mobile, shown on desktop at bottom */}
        <div className="hidden md:block w-full">
          <OnboardingNavButtons
            backHref="/setting-ai-assistant/audience"
            skipHref="/setting-ai-assistant/guardrails"
            showContinue={false}
          />
        </div>
      </div>

      {/* Right Side - Scrollable Content */}
      <div className="md:overflow-hidden">
        <ScrollArea className="h-full rounded-2xl [&>div>div]:!block">
          <SettingCustomizationPreference onNext={handleNext} />
        </ScrollArea>
      </div>

      {/* Mobile Buttons - Shown only on mobile at bottom */}
      <div className="md:hidden w-full mt-6 pb-5">
        <OnboardingNavButtons
          backHref="/setting-ai-assistant/audience"
          skipHref="/setting-ai-assistant/guardrails"
          showContinue={false}
        />
      </div>
    </div>
  );
}
