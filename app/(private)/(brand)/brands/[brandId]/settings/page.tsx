"use client";

import { useBrandContext } from "@/context/brand-context";
import BrandSettingsContainer from "@/features/brand-settings/components/brand-settings-container";

export default function BrandSettingsPage() {
  const { selectedBrand } = useBrandContext();

  return (
    <div className="p-6">
      {selectedBrand && <BrandSettingsContainer />}
    </div>
  );
}
