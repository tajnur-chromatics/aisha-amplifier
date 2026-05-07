"use client";

import { Card } from "@/components/ui/card";
import GuardrailsSafetyForm from "@/features/social/guardrails-safety/components/guardrails-safety-form";

interface SettingGuardrailsProps {
  onNext?: () => void;
}

export default function SettingGuardrails({ onNext }: SettingGuardrailsProps) {
  return (
    <Card className="w-full overflow-hidden border-0 rounded-[24px] p-5 bg-white/35 dark:bg-white/10">
      <div className="px-4">
        <GuardrailsSafetyForm mode="onboarding" onSave={onNext} />
      </div>
    </Card>
  );
}
