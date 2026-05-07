"use client";

import { useCreditPackagesPage } from "@/features/billing/hooks/use-credit-packages-page";

import { CreditPackagesView } from "./credit-packages-view";

export function CreditPackagesContainer() {
  const {
    packages,
    isLoading,
    error,
    refetch,
    balance,
    isCheckingOut,
    selectedId,
    selectedPkg,
    featuredIndex,
    basePricePerCredit,
    handleSelect,
    handleCheckout,
  } = useCreditPackagesPage();

  return (
    <CreditPackagesView
      packages={packages}
      isLoading={isLoading}
      error={error}
      refetch={refetch}
      balance={balance}
      isCheckingOut={isCheckingOut}
      selectedId={selectedId}
      selectedPkg={selectedPkg}
      featuredIndex={featuredIndex}
      basePricePerCredit={basePricePerCredit}
      onSelect={handleSelect}
      onCheckout={handleCheckout}
    />
  );
}
