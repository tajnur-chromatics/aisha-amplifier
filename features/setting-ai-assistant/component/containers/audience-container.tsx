"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { OnboardingNavButtons } from "../onboarding-buttons";
import SettingAudience from "../setting-audience";

export function AudienceContainer() {
  return (
    <div className="flex flex-col md:grid md:grid-cols-2 gap-4 md:h-[calc(100vh-300px)]">
      {/* Left Side - Fixed Header and Footer */}
      <div className="flex flex-col justify-between">
        {/* Top Content */}
        <div className="mb-6 md:mb-0">
          <h1 className="text-2xl font-semibold mb-2">
            Define your Target audience
          </h1>
          <p className="text-sm text-muted-foreground">
            Help the AI understand who your content is meant for, so it can
            generate more relevant engaging content.
          </p>
        </div>

        {/* Bottom Buttons - Hidden on mobile, shown on desktop at bottom */}
        <div className="hidden md:block w-full">
          <OnboardingNavButtons
            backHref="/setting-ai-assistant/preference"
            skipHref="/setting-ai-assistant/ai-customization"
            showContinue={false}
          />
        </div>
      </div>

      {/* Right Side - Scrollable Content */}
      {/* Right Side - Scrollable Content */}
      <div className="md:overflow-hidden">
        <ScrollArea className="h-full rounded-2xl [&>div>div]:!block">
          <SettingAudience />
        </ScrollArea>
      </div>

      {/* Mobile Buttons - Shown only on mobile at bottom */}
      <div className="md:hidden w-full mt-6 pb-5">
        <OnboardingNavButtons
          backHref="/setting-ai-assistant/preference"
          skipHref="/setting-ai-assistant/ai-customization"
          showContinue={false}
        />
      </div>
    </div>
  );
}
