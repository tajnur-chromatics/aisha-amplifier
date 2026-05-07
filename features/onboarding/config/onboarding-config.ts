/**
 * Onboarding Step to Route Mapping
 *
 * Represents the mapping between the backend-provided `onboardingStep`
 * and the corresponding application route.
 *
 * Data Schema:
 * - 1: Initial welcome screen (Maps to Stepper Step 1)
 * - 2: Platform selection (Maps to Stepper Step 3 - occurs after brand creation)
 * - 3: Content selection (Maps to Stepper Step 6)
 * - 4: Preference setup (Maps to Stepper Step 7)
 * - 5+: Onboarding completed
 */
export const ONBOARDING_STEP_ROUTE_MAP: Record<number, string> = {
  1: "/onboarding/welcome",
  2: "/onboarding/platform",
  3: "/onboarding/choose-content",
  4: "/onboarding/preference",
};

export const enum ApiOnboardingStep {
  WELCOME = 1,
  PLATFORM = 2,
  CONTENT = 3,
  PREFERENCE = 4,
  COMPLETED = 5,
  // Brand AI setup fully done (onboarding banner hidden after this)
  BRAND_READY = 6,
}

export const DEFAULT_ONBOARDING_ROUTE = "/onboarding/welcome";
export const ONBOARDING_COMPLETED_STEP = ApiOnboardingStep.COMPLETED;
