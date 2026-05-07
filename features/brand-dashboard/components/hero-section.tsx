import type { Brand } from "@/features/brand/types";
import type { BrandPlan } from "@/features/brand-plan/types";
import type { AutomationLevel, AutomationStatusResponse, ToggleAutomationRequest } from "@/features/dashboard/types";
import type { ConnectedAccount } from "../types";
import { BrandProfileCard } from "./brand-profile-card";
import { TodaysPlanCard } from "./todays-plan-card";

interface HeroSectionProps {
  brand: Brand | undefined;
  brandId: number | undefined;
  connectedAccounts: ConnectedAccount[];
  todaysPlan: BrandPlan | null;
  automationStatus: AutomationStatusResponse | undefined;
  automationLevel: AutomationLevel;
  isStatusLoading: boolean;
  isTogglingFor: (match: Partial<ToggleAutomationRequest>) => boolean;
  hasConnectedPages: boolean;
  onToggleBrandAll: (enable: boolean) => void;
  onToggleFeature: (feature: "generation" | "publish" | "reply", newValue: boolean) => void;
  onWhyPlan: () => void;
}

export function HeroSection({
  brand,
  brandId,
  connectedAccounts,
  todaysPlan,
  automationStatus,
  automationLevel,
  isStatusLoading,
  isTogglingFor,
  hasConnectedPages,
  onToggleBrandAll,
  onToggleFeature,
  onWhyPlan,
}: HeroSectionProps) {
  return (
    <div
      className="rounded-xl p-5 relative overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(to right, #00000000, #FF000066), url('/brand-card-bg.webp')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-y-4 lg:gap-x-4">
        <BrandProfileCard brand={brand} brandId={brandId} connectedAccounts={connectedAccounts} />
        <TodaysPlanCard
          brand={brand}
          todaysPlan={todaysPlan}
          automationStatus={automationStatus}
          automationLevel={automationLevel}
          isStatusLoading={isStatusLoading}
          isTogglingFor={isTogglingFor}
          hasConnectedPages={hasConnectedPages}
          onToggleBrandAll={onToggleBrandAll}
          onToggleFeature={onToggleFeature}
          onWhyPlan={onWhyPlan}
        />
      </div>
    </div>
  );
}
