"use client";

import DoubleArrow from "@/assets/icons/onboarding/double-arrow";
import PlusIcon from "@/assets/icons/onboarding/plus-icon";
import TickIcon from "@/assets/icons/onboarding/tick-icon";
import { JUST_COMPLETED_KEY, ONBOARDING_ACTIVE_KEY, useBrandSetup } from "@/context/brand-setup-context";
import { useBrandSetupTransition } from "@/context/brand-setup-transition-context";
import { OnboardingPageHeader } from "@/features/onboarding/components/onboarding-page-header";
import { useCompleteOnboarding } from "@/features/onboarding/hook/use-complete-onboarding";
import { cn } from "@/lib/utils";

const OPTIONS = [
  {
    id: "add-brand",
    title: "Add Another Brand",
    description: "Set up a new brand identity",
    icon: PlusIcon,
    route: "/new-brand/brand",
  },
  {
    id: "done",
    title: "I'm Done For Now",
    description: "Go to the dashboard",
    icon: TickIcon,
    route: "/dashboard",
  },
];

export default function OnboardingAnotherBrandPage() {
  const { navigateWithTransition } = useBrandSetupTransition();
  const { brandId } = useBrandSetup();
  const completeOnboarding = useCompleteOnboarding();

  const handleSelect = (route: string) => {
    if (route === "/dashboard") {
      completeOnboarding();
      sessionStorage.removeItem(ONBOARDING_ACTIVE_KEY);
      sessionStorage.setItem(JUST_COMPLETED_KEY, "true");
      navigateWithTransition(brandId ? `/brands/${brandId}/overview` : "/dashboard");
      return;
    }
    navigateWithTransition(route);
  };

  return (
    <div className="flex flex-col items-center">
      {/* Top Icon */}
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-lg">
        <PlusIcon />
      </div>

      <OnboardingPageHeader
        title="Do you want to add another brand?"
        description="You can manage multiple brands with separate identities and social accounts."
        align="center"
      />

      {/* Option Cards */}
      <div className="w-full space-y-3 mt-8">
        {OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            data-testid={option.id}
            onClick={() => handleSelect(option.route)}
            className={cn(
              "w-full p-4 rounded-xl bg-[#F7F7F7] dark:bg-white/5 flex items-center justify-between",
              "transition-all hover:bg-[#EFEFEF] dark:hover:bg-white/10 text-left group",
            )}
          >
            <div className="flex items-center gap-4">
              {/* Icon */}
              <div className={cn("w-15 h-15 rounded-xl flex items-center justify-center bg-white dark:bg-white/10")}>
                <option.icon />
              </div>

              {/* Text */}
              <div>
                <p className="font-normal text-foreground">{option.title}</p>
                <p className="text-sm text-muted-foreground">{option.description}</p>
              </div>
            </div>

            {/* Arrow */}
            <DoubleArrow className="text-primary" />
          </button>
        ))}
      </div>
    </div>
  );
}
