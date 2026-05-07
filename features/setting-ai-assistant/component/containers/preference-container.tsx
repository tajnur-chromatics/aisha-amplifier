import { ScrollArea } from "@/components/ui/scroll-area";
import { OnboardingNavButtons } from "../onboarding-buttons";
import SettingPreferences from "../setting-preference";

export function PreferenceContainer() {
  return (
    <div className="flex flex-col md:grid md:grid-cols-2 gap-4 md:h-[calc(100vh-300px)]">
      {/* Left Side - Fixed Header and Footer */}
      <div className="flex flex-col justify-between">
        {/* Top Content */}
        <div className="mb-6 md:mb-0">
          <h1 className="text-2xl font-semibold mb-2">
            Configure posting preferences for your connected pages
          </h1>
          <p className="text-sm text-muted-foreground">
            Choose posting times, content types, and automation rules for each
            connected page.
          </p>
        </div>

        {/* Bottom Buttons - Hidden on mobile, shown on desktop at bottom */}
        <div className="hidden md:block w-full">
          <OnboardingNavButtons
            showBack={false}
            skipHref="/setting-ai-assistant/audience"
            showContinue={false}
          />
        </div>
      </div>

      {/* Right Side - Scrollable Content */}
      <div className="md:overflow-hidden">
        <ScrollArea className="h-full rounded-2xl [&>div>div]:!block">
          <SettingPreferences />
        </ScrollArea>
      </div>

      {/* Mobile Buttons - Shown only on mobile at bottom */}
      <div className="md:hidden w-full mt-6 pb-5">
        <OnboardingNavButtons
          showBack={false}
          skipHref="/setting-ai-assistant/audience"
          showContinue={false}
        />
      </div>
    </div>
  );
}
