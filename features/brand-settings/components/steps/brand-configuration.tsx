"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBrandContext } from "@/context/brand-context";
import { BrandConfigurationForm } from "@/features/brand/components/brand-configuration-form";
import { useBrand, useUpdateBrand } from "@/features/brand/hooks";
import { UpdateBrandRequest } from "@/features/brand/types";
import { BrandConfigurationSkeleton } from "@/features/brand-settings/components/skeletons/brand-configuration-skeleton";

export default function BrandConfiguration() {
  const { selectedBrand } = useBrandContext();
  const brandId = selectedBrand?.brandId;
  const { data: brand, isLoading: isLoadingBrand } = useBrand(brandId);
  const updateBrand = useUpdateBrand();

  const handleSubmit = async (data: Omit<UpdateBrandRequest, "brandId">) => {
    if (!brandId) return;

    await updateBrand.mutateAsync({
      ...data,
      brandId,
    });
  };

  const isLoading = isLoadingBrand;
  const isDuplicateError = updateBrand.isDuplicateError;

  if (isLoading) {
    return <BrandConfigurationSkeleton />;
  }

  if (!brand) {
    return (
      <div className="bg-white/20 dark:bg-white/5 rounded-3xl p-6 sm:p-8">
        <div className="p-8 border border-dashed border-muted-foreground/30 rounded-2xl text-center">
          <p className="text-muted-foreground">No brand found. Please create a brand first.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/20 dark:bg-white/5 rounded-3xl p-6 sm:p-8">
      <BrandConfigurationForm
        brand={brand}
        onSubmit={handleSubmit}
        isExternalLoading={updateBrand.isLoading}
        duplicateError={isDuplicateError}
        onDuplicateErrorClear={updateBrand.reset}
        renderFooter={({ isSubmitting, handleSubmit: onSave }) => (
          <div className="pt-6">
            <Button onClick={onSave} disabled={isSubmitting} className="w-full h-12 rounded-xl">
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        )}
      />
    </div>
  );
}
