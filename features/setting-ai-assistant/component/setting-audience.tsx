"use client";

import { Card } from "@/components/ui/card";
import TargetAudienceSection from "@/features/social/target-audience/components/target-audience-section";

interface SettingAudienceProps {
  onNext?: () => void;
}

export default function SettingAudience({ onNext }: SettingAudienceProps) {
  return (
    <Card className="w-full overflow-hidden border-0 rounded-[24px] p-5 bg-white/35 dark:bg-white/10">
      <TargetAudienceSection mode="onboarding" showHeader={true} />
    </Card>
  );
}
