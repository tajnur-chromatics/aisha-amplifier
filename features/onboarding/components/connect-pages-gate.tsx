"use client";

import { Link2, Link2Off } from "lucide-react";
import { usePathname } from "next/navigation";
import { ReactNode, useMemo } from "react";
import { useBrandContext } from "@/context/brand-context";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import { useUserSocialTokens } from "@/features/social-connections/facebook/hooks/use-user-social-tokens";

/**
 * Wraps brand route content. Blocks the two truly inert states:
 * 1. No social platform linked (user-level)
 * 2. No pages/accounts connected to this brand (brand-level)
 *
 * Bypassed on settings and new-brand routes.
 * "No posts collected" is handled separately by BrandSetupWarningBanner (dismissable).
 */
export function ConnectPagesGate({ children }: { children: ReactNode }) {
  const { selectedBrand } = useBrandContext();
  const brandId = selectedBrand?.brandId;
  const pathname = usePathname();

  // User-level: are any social platforms linked?
  const { data: userTokens, isLoading: isLoadingTokens, isFetching: isFetchingTokens } = useUserSocialTokens();

  // Brand-level: are any pages connected to this brand?
  const {
    data: connectedPagesData,
    isLoading: isLoadingPages,
    isFetching: isFetchingPages,
  } = useConnectedPages(brandId);

  const isSettingsPage = pathname?.includes(`/brands/${brandId}/settings`);
  const isNewBrandFlow = pathname?.startsWith("/new-brand");

  // Block on initial fetch OR when no cached data exists yet (post-onboarding navigation).
  // Once data is cached, background refetches (tab focus, stale time) won't trigger loading.
  // Added isFetched check to ensure we have data at least once before showing the gate.
  const isLoading =
    (isLoadingTokens ||
      isLoadingPages ||
      (!userTokens && isFetchingTokens) ||
      (!connectedPagesData && isFetchingPages)) &&
    (!userTokens || !connectedPagesData);

  // Determine which setup step is incomplete
  const incompleteStep = useMemo(() => {
    // Don't show gate if we haven't fetched data yet
    if (!userTokens || !connectedPagesData) return null;

    // No social platform linked at user level
    if (userTokens.length === 0) {
      return {
        path: "/new-brand/platform",
        completedSteps: [1],
        title: "Link Your Social Platform",
        cta: "Link Platform",
      };
    }

    // Platform linked but no pages connected to this brand
    const hasConnectedPages = connectedPagesData.some(
      (token) => token.connectedPages && token.connectedPages.length > 0,
    );
    if (!hasConnectedPages) {
      return {
        path: `/brands/${brandId}/settings?step=2`,
        title: "Select a Page or Account",
        cta: "Select Pages",
      };
    }

    return null;
  }, [userTokens, connectedPagesData, brandId]);

  if (isSettingsPage || isNewBrandFlow || isLoading || !brandId || !incompleteStep) {
    return <>{children}</>;
  }

  const handleResume = () => {
    if (incompleteStep.completedSteps) {
      localStorage.setItem("new_brand_brand_id", String(brandId));
      localStorage.setItem("new_brand_completed_steps", JSON.stringify(incompleteStep.completedSteps));
      localStorage.setItem("new_brand_current_path", incompleteStep.path);
    }
    window.location.href = incompleteStep.path;
  };

  // 5rem = header height, 24px = main container vertical padding (p-3 top + bottom)
  return (
    <div className="flex-1 relative overflow-hidden min-h-[calc(100vh-5rem-24px)]" data-testid="connect-pages-gate">
      <div className="blur-sm pointer-events-none select-none overflow-hidden max-h-[calc(100vh-5rem-24px)]">
        {children}
      </div>

      <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-xs">
        <div className="w-full max-w-md mx-4 rounded-2xl border bg-background p-8 shadow-lg">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Link2Off className="h-6 w-6 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-semibold">{incompleteStep.title}</h2>
              <p className="text-sm text-muted-foreground">
                Everything in Aisha, content creation, scheduling, analytics, runs through your connected accounts.
                {selectedBrand?.name
                  ? ` Connect at least one Facebook Page or Instagram account to start using "${selectedBrand.name}".`
                  : " Connect at least one Facebook Page or Instagram account to get started."}
              </p>
            </div>
            <button
              type="button"
              onClick={handleResume}
              data-testid="connect-pages-gate-cta"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-white hover:bg-primary/90 transition-colors cursor-pointer"
            >
              <Link2 className="h-4 w-4" />
              {incompleteStep.cta}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
