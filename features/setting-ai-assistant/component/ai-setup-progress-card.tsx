"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCustomizationPreference } from "@/features/social/customization-preference/hooks/use-customization-preference";
import { useGuardrailsSafetyList } from "@/features/social/guardrails-safety/hooks/use-guardrails-safety";
import { useTargetAudiences } from "@/features/social/target-audience/hooks/use-target-audience";
import { useUserPostPreferences } from "@/features/social/user-preferences/hooks/use-user-preferences";
import { useConnectionStatus } from "@/features/social-connections/facebook/hooks/use-connection-status";

interface SetupStep {
  url: string;
  subtitle: string;
}

export function AiSetupProgressCard() {
  const router = useRouter();

  // Fetch all data
  const { data: connectionStatus, isLoading: loadingConnection } = useConnectionStatus();
  const { data: userPreferences, isLoading: loadingPrefs } = useUserPostPreferences();
  const { data: targetAudiences, isLoading: loadingAudience } = useTargetAudiences(1);
  const { data: customizationPreference, isLoading: loadingCustomization } = useCustomizationPreference();
  const { data: guardrails, isLoading: loadingGuardrails } = useGuardrailsSafetyList();

  const isFacebookConnected = !!connectionStatus?.platformUserId;
  const isLoading = loadingConnection || loadingPrefs || loadingAudience || loadingCustomization || loadingGuardrails;

  // Step completion logic
  const steps = {
    preference: {
      required: isFacebookConnected,
      complete: (userPreferences?.length ?? 0) > 0,
    },
    audience: {
      complete: (targetAudiences?.items?.length ?? 0) > 0,
    },
    customization: {
      complete: !!customizationPreference?.customizationPreferenceId,
    },
    guardrails: {
      complete: !!guardrails?.guardrailsAndSafetyId,
    },
  };

  // Get first incomplete step
  const getNextStep = (): SetupStep | null => {
    if (steps.preference.required && !steps.preference.complete) {
      return {
        url: "/setting-ai-assistant/preference",
        subtitle: "Configure your posting preferences",
      };
    }
    if (!steps.audience.complete) {
      return {
        url: "/setting-ai-assistant/audience",
        subtitle: "Define your target audience",
      };
    }
    if (!steps.customization.complete) {
      return {
        url: "/setting-ai-assistant/ai-customization",
        subtitle: "Customize your AI's voice and style",
      };
    }
    if (!steps.guardrails.complete) {
      return {
        url: "/setting-ai-assistant/guardrails",
        subtitle: "Set up safety rules",
      };
    }
    return null; // All complete
  };

  const nextStep = getNextStep();

  // Only show card when ALL data is loaded AND there's an incomplete step
  if (isLoading) return null;
  if (!nextStep) return null;

  return (
    <Card className="bg-card/35 gap-0 px-5">
      <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-col gap-2">
          <p className="text-2xl font-normal">Finish setting up your AI assistant</p>
          <p className="text-base font-normal max-w-[400px]">{nextStep.subtitle}</p>
        </div>

        <Button
          className="!px-8 !py-4 rounded-[99px] text-sm font-normal w-full sm:w-fit"
          onClick={() => router.push(nextStep.url)}
        >
          <span>Continue to AI Assistant Settings</span>
          <ArrowRight className="h-5 w-5" />
        </Button>
      </CardContent>
    </Card>
  );
}
