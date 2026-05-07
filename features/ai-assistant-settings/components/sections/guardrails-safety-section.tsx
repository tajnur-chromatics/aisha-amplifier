"use client";

import GuardrailsSafetyForm from "@/features/social/guardrails-safety/components/guardrails-safety-form";

export default function GuardrailsSafetySection() {
  return (
    <div className="w-full overflow-hidden border-0 shadow-xl rounded-lg md:rounded-[1.5rem] bg-white/35 dark:bg-white/10">
      <div className="p-4 sm:p-6 md:p-[2.25rem]">
        <GuardrailsSafetyForm mode="settings" />
      </div>
    </div>
  );
}
