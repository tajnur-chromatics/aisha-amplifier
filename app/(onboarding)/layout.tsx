import { ReactNode } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { BRAND } from "@/constants/brand";
import { BrandSetupProvider } from "@/context/brand-setup-context";
import { BrandSetupTransitionProvider } from "@/context/brand-setup-transition-context";
import { ONBOARDING_FLOW_STEPS } from "@/features/brand-setup/config/brand-setup-steps";
import { OnboardingCompletedCheck } from "@/features/onboarding/components/onboarding-completed-check";
import { OnboardingHeader } from "@/features/onboarding/components/onboarding-header";
import { OnboardingMain } from "./onboarding-main";

interface OnboardingLayoutProps {
  children: ReactNode;
}

export const metadata = {
  title: BRAND.name,
  description: `${BRAND.name} Onboarding`,
};

export default function OnboardingLayout({ children }: OnboardingLayoutProps) {
  return (
    <RoleGuard>
      <OnboardingCompletedCheck>
        <BrandSetupProvider flowType="onboarding">
          <BrandSetupTransitionProvider steps={ONBOARDING_FLOW_STEPS}>
            <div className="min-h-screen flex flex-col bg-gradient-base relative overflow-hidden">
              {/* Top-left gradient blob */}
              <div className="fixed -top-[200px] -left-[200px] w-[300px] h-[300px] rounded-full bg-primary dark:bg-primary/40 blur-[100px] pointer-events-none hidden sm:block z-0" />

              {/* Bottom-right gradient blob */}
              <div className="fixed -bottom-[200px] -right-[200px] w-[300px] h-[300px] rounded-full bg-primary dark:bg-primary/40 blur-[100px] pointer-events-none hidden sm:block z-0" />

              {/* Main content wrapper */}
              <div className="relative z-10 flex flex-col h-screen">
                <OnboardingHeader />
                <OnboardingMain>{children}</OnboardingMain>
              </div>
            </div>
          </BrandSetupTransitionProvider>
        </BrandSetupProvider>
      </OnboardingCompletedCheck>
    </RoleGuard>
  );
}
