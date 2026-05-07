import { ReactNode } from "react";
import { OnboardingCheck } from "@/features/onboarding/components/onboarding-check";

interface PrivateLayoutProps {
  children: ReactNode;
}

export default function PrivateLayout({ children }: PrivateLayoutProps) {
  return <OnboardingCheck>{children}</OnboardingCheck>;
}
