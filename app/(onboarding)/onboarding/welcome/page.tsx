"use client";

import BrandIcon from "@/assets/icons/onboarding/brand-icon";
import UsersIcon from "@/assets/icons/onboarding/users-icon";
import { useBrandSetup } from "@/context/brand-setup-context";
import { useBrandSetupTransition } from "@/context/brand-setup-transition-context";
import { OnboardingPageHeader } from "@/features/onboarding/components/onboarding-page-header";
import { cn } from "@/lib/utils";

const OPTIONS = [
  {
    id: "single" as const,
    title: "Set up my first brand",
    description: "I want to manage one business or personal brand",
    icon: BrandIcon,
    href: "/onboarding/brand",
  },
  {
    id: "multiple" as const,
    title: "I manage multiple brands",
    description: "I have several businesses or clients to manage",
    icon: UsersIcon,
    href: "/onboarding/brand",
  },
];

export default function OnboardingWelcome() {
  const { navigateWithTransition } = useBrandSetupTransition();
  const { completeStep, setWantsMultipleBrands } = useBrandSetup();

  const handleSelect = (id: "single" | "multiple", href: string) => {
    setWantsMultipleBrands(id === "multiple");
    completeStep(1);
    navigateWithTransition(href);
  };

  return (
    <div>
      <OnboardingPageHeader
        title="Welcome to Aisha"
        description="Let's set up your brand so Aisha can start growing your social presence automatically."
        align="center"
      />

      <div className="space-y-4 mt-8">
        {OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => handleSelect(option.id, option.href)}
            className={cn(
              "w-full p-4 rounded-xl border-2 bg-[#F7F7F7] dark:bg-white/10 flex items-center gap-4 transition-all text-left cursor-pointer",
              "border-gray-50 dark:border-white/10 hover:border-primary! hover:bg-primary/5!",
            )}
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-white dark:bg-white/10">
              <option.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="font-semibold text-foreground">{option.title}</p>
              <p className="text-sm text-muted-foreground">{option.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
