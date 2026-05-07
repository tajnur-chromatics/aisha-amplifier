"use client";

import SettingCustomizationPreference from "./setting-customization-preference";

interface SettingAiCustomizationProps {
  onNext?: () => void;
}

export default function SettingAiCustomization({
  onNext,
}: SettingAiCustomizationProps) {
  return <SettingCustomizationPreference onNext={onNext} />;
}
