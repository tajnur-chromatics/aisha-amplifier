import { useEffect, useState } from "react";
import { toast } from "sonner";

import { useCheckoutSession } from "@/features/billing/hooks/use-checkout-session";
import { useCreditPackages } from "@/features/billing/hooks/use-credit-packages";
import { useUserCredit } from "@/features/billing/hooks/use-user-credit";
import { CreditPackage } from "@/features/billing/types/credit-package-types";

export function findFeaturedIndex(packages: CreditPackage[]): number {
  if (packages.length <= 1) return 0;
  if (packages.length === 2) return 1;
  return Math.floor(packages.length / 2);
}

export function useCreditPackagesPage() {
  const { data: packages, isLoading, error, refetch } = useCreditPackages();
  const { balance } = useUserCredit();
  const checkoutMutation = useCheckoutSession();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    if (packages && packages.length > 0 && selectedId === null) {
      const featured = findFeaturedIndex(packages);
      setSelectedId(packages[featured].creditPackageId);
    }
  }, [packages, selectedId]);

  const handleSelect = (pkg: CreditPackage) => {
    setSelectedId(pkg.creditPackageId);
  };

  const handleCheckout = (pkg: CreditPackage) => {
    setSelectedId(pkg.creditPackageId);
    checkoutMutation.mutate(
      { creditPackageId: pkg.creditPackageId },
      {
        onError: () => {
          toast.error("Failed to create checkout session. Please try again.");
        },
      },
    );
  };

  const featuredIndex = packages ? findFeaturedIndex(packages) : -1;
  const selectedPkg = packages?.find((p) => p.creditPackageId === selectedId) ?? null;
  const basePricePerCredit =
    packages && packages.length > 0 ? packages[0].priceUsd / (packages[0].baseCredits + packages[0].bonusCredits) : 0;

  return {
    packages,
    isLoading,
    error,
    refetch,
    balance,
    isCheckingOut: checkoutMutation.isPending,
    selectedId,
    selectedPkg,
    featuredIndex,
    basePricePerCredit,
    handleSelect,
    handleCheckout,
  };
}
