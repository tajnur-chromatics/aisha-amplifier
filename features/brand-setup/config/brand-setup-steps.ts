export interface BrandSetupStep {
  step: number;
  path: string;
  label: string;
}

export type BrandSetupFlowType = "onboarding" | "new-brand";

export const ONBOARDING_FLOW_STEPS: BrandSetupStep[] = [
  { step: 1, path: "/onboarding/welcome", label: "Welcome Onboard" },
  { step: 2, path: "/onboarding/brand", label: "Create Brand" },
  { step: 3, path: "/onboarding/platform", label: "Select Platform" },
  { step: 4, path: "/onboarding/page", label: "Select Page" },
  { step: 5, path: "/onboarding/ownership", label: "Ownership" },
  { step: 6, path: "/onboarding/choose-content", label: "Choose Content" },
  { step: 7, path: "/onboarding/preference", label: "Preference" },
  { step: 8, path: "/onboarding/brand-voice", label: "Brand Voice" },
  { step: 9, path: "/onboarding/another-brand", label: "Another Brand" },
];

export const NEW_BRAND_FLOW_STEPS: BrandSetupStep[] = [
  { step: 1, path: "/new-brand/brand", label: "Create Brand" },
  { step: 2, path: "/new-brand/platform", label: "Select Platform" },
  { step: 3, path: "/new-brand/page", label: "Select Page" },
  { step: 4, path: "/new-brand/ownership", label: "Ownership" },
  { step: 5, path: "/new-brand/choose-content", label: "Choose Content" },
  { step: 6, path: "/new-brand/preference", label: "Preference" },
  { step: 7, path: "/new-brand/complete", label: "Complete" },
];

export function getStepsForFlow(flowType: BrandSetupFlowType): BrandSetupStep[] {
  return flowType === "onboarding" ? ONBOARDING_FLOW_STEPS : NEW_BRAND_FLOW_STEPS;
}

export function getStepFromPathForFlow(pathname: string, steps: BrandSetupStep[]): number {
  const found = steps.find((s) => s.path === pathname);
  return found?.step ?? 1;
}

export function getPreviousPathForFlow(pathname: string, steps: BrandSetupStep[]): string {
  const step = getStepFromPathForFlow(pathname, steps);
  const prevStep = steps.find((s) => s.step === step - 1);
  return prevStep?.path ?? steps[0].path;
}

export function getNextPathForFlow(pathname: string, steps: BrandSetupStep[]): string | null {
  const step = getStepFromPathForFlow(pathname, steps);
  const nextStep = steps.find((s) => s.step === step + 1);
  return nextStep?.path ?? null;
}
