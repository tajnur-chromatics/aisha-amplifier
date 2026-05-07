"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, Loader2, Unlink } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import DoubleArrow from "@/assets/icons/onboarding/double-arrow";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useBrandSetup } from "@/context/brand-setup-context";
import { useBrandSetupTransition } from "@/context/brand-setup-transition-context";
import { useBrand } from "@/features/brand/hooks";
import { useBrands } from "@/features/brand/hooks/use-brands";
import { getConnectedPages } from "@/features/brand/services/brand.service";
import { DISCONNECT_CONFIG } from "@/features/brand-settings/constants/pages";
import { getPreviousPathForFlow } from "@/features/brand-setup/config/brand-setup-steps";
import { OnboardingPageHeader } from "@/features/onboarding/components/onboarding-page-header";
import { AVATAR_GRADIENTS, SocialPageRow } from "@/features/onboarding/components/social-page-row";
import { useAllConnectedPages } from "@/features/social-connections/facebook/hooks/use-all-connected-pages";
import { useAllFacebookPages } from "@/features/social-connections/facebook/hooks/use-all-facebook-pages";
import {
  useConnectInstagramDirectAccountToBrand,
  useConnectPageToBrand,
} from "@/features/social-connections/facebook/hooks/use-connect-page-to-brand";
import { useToggleConnectedPage } from "@/features/social-connections/facebook/hooks/use-social-media-toggle";
import type { ConnectedPage } from "@/features/social-connections/facebook/types";
import { useDisconnectInstagram } from "@/features/social-connections/instagram/hooks/use-disconnect-instagram";
import { useConnectTikTokToBrand } from "@/features/social-connections/tiktok/hooks/use-connect-tiktok-to-brand";
import { useDisconnectTikTokToAccount } from "@/features/social-connections/tiktok/hooks/use-disconnect-tiktok-to-account";
import { cn } from "@/lib/utils";
import { getFacebookPageProfileUrl } from "@/utils/social/get-facebook-page-profile-url";

export function PageSelectionStep() {
  const [selectedPages, setSelectedPages] = useState<Set<string>>(new Set());
  const [connectingPageId, setConnectingPageId] = useState<string | null>(null);
  const [disconnectingPageId, setDisconnectingPageId] = useState<string | null>(null);
  const [disconnectTarget, setDisconnectTarget] = useState<{
    id: string;
    userSocialTokenId: number;
    type: "page" | "instagram" | "tiktok";
    name: string;
    connectedBrandId: number;
  } | null>(null);
  const pathname = usePathname();
  const { navigateWithTransition } = useBrandSetupTransition();
  const { completeStep, brandId, steps, currentStep } = useBrandSetup();
  const queryClient = useQueryClient();

  const { data: brand } = useBrand(brandId ?? undefined);
  const brandName = brand?.name ?? "your brand";

  const { data: brands } = useBrands({ PageSize: 100 });
  const brandMap = useMemo(() => new Map((brands ?? []).map((b) => [b.brandId, b])), [brands]);

  const { data: allPages, isLoading: isLoadingPages } = useAllFacebookPages();
  const { data: connectedPages, isLoading: isLoadingConnected } = useAllConnectedPages();

  const isLoading = isLoadingPages || isLoadingConnected;

  const { connectedToCurrentBrand, connectedToOtherBrands, availablePages, uniqueBrandCount } = useMemo(() => {
    if (!allPages)
      return { connectedToCurrentBrand: [], connectedToOtherBrands: [], availablePages: [], uniqueBrandCount: 0 };

    const connectedToCurrent: typeof allPages = [];
    const connectedToOther: typeof allPages = [];
    const available: typeof allPages = [];
    const otherBrandIds = new Set<number>();

    allPages.forEach((page) => {
      if (page.login_method === "instagram") {
        const connectedPage = connectedPages?.find((cp) => cp.instagramUsername === page.username);
        if (connectedPage?.brandId === brandId) {
          connectedToCurrent.push(page);
        } else if (connectedPage?.brandId && connectedPage.brandId !== brandId) {
          connectedToOther.push(page);
          otherBrandIds.add(connectedPage.brandId);
        } else if (!connectedPage?.brandId) {
          available.push(page);
        }
        return;
      }

      const connectedPage = connectedPages?.find((cp) => cp.pageId === page.id);
      if (connectedPage?.brandId === brandId) {
        connectedToCurrent.push(page);
      } else if (connectedPage?.brandId && connectedPage.brandId !== brandId) {
        connectedToOther.push(page);
        otherBrandIds.add(connectedPage.brandId);
      } else if (!connectedPage?.brandId) {
        available.push(page);
      }
    });

    return {
      connectedToCurrentBrand: connectedToCurrent,
      connectedToOtherBrands: connectedToOther,
      availablePages: available,
      uniqueBrandCount: otherBrandIds.size,
    };
  }, [allPages, connectedPages, brandId]);

  const groupedAvailablePages = useMemo(() => {
    if (!availablePages.length) return [];

    const groups = new Map<number, { accountName: string; pages: typeof availablePages }>();

    availablePages.forEach((page) => {
      const existing = groups.get(page.userSocialTokenId);
      if (existing) {
        existing.pages.push(page);
      } else {
        groups.set(page.userSocialTokenId, {
          accountName: page.accountName,
          pages: [page],
        });
      }
    });

    return Array.from(groups.entries())
      .map(([userSocialTokenId, { accountName, pages }]) => ({
        userSocialTokenId,
        accountName,
        pages,
      }))
      .sort((a, b) => {
        const aIsIg = a.pages.some((p) => p.login_method === "instagram");
        const bIsIg = b.pages.some((p) => p.login_method === "instagram");
        if (aIsIg === bIsIg) return 0;
        return aIsIg ? 1 : -1;
      });
  }, [availablePages]);

  const connectPage = useConnectPageToBrand();
  const connectInstagramAccount = useConnectInstagramDirectAccountToBrand();
  const connectTikTokAccount = useConnectTikTokToBrand();
  const toggleConnectedPage = useToggleConnectedPage();
  const disconnectInstagram = useDisconnectInstagram();
  const disconnectTikTok = useDisconnectTikTokToAccount();

  // Auto-select when there is exactly one available page/account and none already connected
  const autoSelectedRef = useRef(false);
  useEffect(() => {
    if (autoSelectedRef.current || isLoading || !brandId) return;
    if (connectedToCurrentBrand.length > 0 || availablePages.length !== 1) return;

    autoSelectedRef.current = true;
    const page = availablePages[0];
    const loginMethod = page.login_method?.toLowerCase();

    setConnectingPageId(page.id);

    const connect = async () => {
      try {
        if (loginMethod === "instagram") {
          await connectInstagramAccount.mutateAsync({
            pageId: page.id,
            userSocialTokenId: page.userSocialTokenId,
            brandId,
          });
        } else if (loginMethod === "tiktok") {
          await connectTikTokAccount.mutateAsync({ userSocialTokenId: page.userSocialTokenId, brandId });
        } else {
          await connectPage.mutateAsync({
            pageId: page.id,
            userSocialTokenId: page.userSocialTokenId,
            brandId,
          });
        }
        setSelectedPages((prev) => new Set(prev).add(page.id));
      } catch {
        autoSelectedRef.current = false;
        toast.error("Failed to connect page. Please try selecting it manually.");
      } finally {
        setConnectingPageId(null);
      }
    };
    connect();
  }, [
    isLoading,
    brandId,
    connectedToCurrentBrand.length,
    availablePages,
    connectInstagramAccount,
    connectPage,
    connectTikTokAccount,
  ]);

  const handleDeselectPage = async (
    pageId: string,
    userSocialTokenId: number,
    directLoginMethod?: "instagram" | "tiktok",
  ) => {
    const previousConnectedPages = queryClient.getQueryData<ConnectedPage[]>(["facebook-all-connected-pages"]);

    setDisconnectingPageId(pageId);
    try {
      if (directLoginMethod === "instagram" && brandId) {
        await disconnectInstagram.mutateAsync({ userSocialTokenId, brandId });
        queryClient.invalidateQueries({ queryKey: ["facebook-all-connected-pages"] });
      } else if (directLoginMethod === "tiktok" && brandId) {
        await disconnectTikTok.mutateAsync({ userSocialTokenId, brandId });
        queryClient.invalidateQueries({ queryKey: ["facebook-all-connected-pages"] });
      } else {
        await toggleConnectedPage.mutateAsync(pageId);
      }

      // Move card to available section after mutation succeeds
      queryClient.setQueryData<ConnectedPage[]>(["facebook-all-connected-pages"], (old) =>
        old?.map((p) => {
          if (directLoginMethod === "instagram") {
            const matchingPage = allPages?.find((ap) => ap.id === pageId);
            if (matchingPage && p.instagramUsername === matchingPage.username) {
              return { ...p, brandId: null };
            }
            return p;
          }
          if (directLoginMethod === "tiktok") {
            return p.pageId === pageId ? { ...p, brandId: null } : p;
          }
          return p.pageId === pageId ? { ...p, brandId: null } : p;
        }),
      );

      setSelectedPages((prev) => {
        const next = new Set(prev);
        next.delete(pageId);
        return next;
      });
    } catch {
      queryClient.setQueryData(["facebook-all-connected-pages"], previousConnectedPages);
    } finally {
      setDisconnectingPageId(null);
    }
  };

  // Handle disconnect with confirmation modal
  const handleDisconnectClick = (
    pageId: string,
    userSocialTokenId: number,
    type: "page" | "instagram" | "tiktok",
    name: string,
    connectedBrandId: number,
  ) => {
    setDisconnectTarget({ id: pageId, userSocialTokenId, type, name, connectedBrandId });
  };

  const handleDisconnectConfirm = async (e?: React.MouseEvent) => {
    if (!disconnectTarget) return;

    // Prevent Radix from automatically closing the dialog
    if (e) {
      e.preventDefault();
    }

    try {
      switch (disconnectTarget.type) {
        case "page":
          await toggleConnectedPage.mutateAsync(disconnectTarget.id);
          toast.success("Page Disconnected", {
            description: "The page has been removed and is now available to reconnect.",
          });
          break;
        case "instagram":
          await disconnectInstagram.mutateAsync({
            userSocialTokenId: disconnectTarget.userSocialTokenId,
            brandId: disconnectTarget.connectedBrandId,
          });
          toast.success("Instagram Account Disconnected", {
            description: "The account has been removed and is now available to reconnect.",
          });
          break;
        case "tiktok":
          await disconnectTikTok.mutateAsync({
            userSocialTokenId: disconnectTarget.userSocialTokenId,
            brandId: disconnectTarget.connectedBrandId,
          });
          // Toast is handled by useDisconnectTikTokToBrand hook
          break;
      }

      // Invalidate queries to refresh the data and make accounts available
      queryClient.invalidateQueries({ queryKey: ["facebook-all-connected-pages"] });
      queryClient.invalidateQueries({ queryKey: ["facebook-all-pages"] });
      queryClient.invalidateQueries({ queryKey: ["instagram-all-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["tiktok-connection-status"] });

      // Close the dialog manually after mutation settles
      setDisconnectTarget(null);
    } catch {
      toast.error("Disconnection Failed", {
        description: "Failed to disconnect. Please try again.",
      });
    }
  };

  const isDisconnecting =
    (disconnectTarget?.type === "page" && toggleConnectedPage.isPending) ||
    (disconnectTarget?.type === "instagram" && disconnectInstagram.isPending) ||
    (disconnectTarget?.type === "tiktok" && disconnectTikTok.isPending);

  const handleSelectPage = async (
    pageId: string,
    userSocialTokenId: number,
    directLoginMethod?: "instagram" | "tiktok",
  ) => {
    if (!brandId) return;

    if (selectedPages.has(pageId)) {
      setSelectedPages((prev) => {
        const next = new Set(prev);
        next.delete(pageId);
        return next;
      });
      return;
    }

    const previousConnectedPages = queryClient.getQueryData<ConnectedPage[]>(["facebook-all-connected-pages"]);

    setConnectingPageId(pageId);
    try {
      const payload = {
        pageId,
        userSocialTokenId,
        brandId,
      };

      if (directLoginMethod === "instagram") {
        await connectInstagramAccount.mutateAsync(payload);
      } else if (directLoginMethod === "tiktok") {
        await connectTikTokAccount.mutateAsync({ userSocialTokenId, brandId });
      } else {
        await connectPage.mutateAsync(payload);
      }

      // Optimistic update - immediately move card to connected section
      queryClient.setQueryData<ConnectedPage[]>(["facebook-all-connected-pages"], (old) => {
        if (!old) return old;
        const matchingPage = allPages?.find((p) => p.id === pageId);
        if (!matchingPage) return old;

        if (directLoginMethod === "instagram") {
          const hasEntry = old.some((p) => p.instagramUsername === matchingPage.username);
          if (hasEntry) {
            return old.map((p) => (p.instagramUsername === matchingPage.username ? { ...p, brandId } : p));
          }
          return [
            ...old,
            {
              pageId,
              pageName: matchingPage.name,
              userPageTokenId: 0,
              userSocialTokenId,
              instagramUserId: matchingPage.id,
              instagramUsername: matchingPage.username,
              connectedAtUtc: new Date().toISOString(),
              isActive: true,
              isConnected: true,
              brandId,
              loginMethod: "instagram" as const,
            },
          ];
        }

        if (directLoginMethod === "tiktok") {
          const hasEntry = old.some((p) => p.pageId === pageId);
          if (hasEntry) {
            return old.map((p) => (p.pageId === pageId ? { ...p, brandId } : p));
          }
          return [
            ...old,
            {
              pageId,
              pageName: matchingPage.name,
              userPageTokenId: 0,
              userSocialTokenId,
              connectedAtUtc: new Date().toISOString(),
              isActive: true,
              isConnected: true,
              brandId,
              loginMethod: "tiktok" as const,
            },
          ];
        }

        const hasEntry = old.some((p) => p.pageId === pageId);
        if (hasEntry) {
          return old.map((p) => (p.pageId === pageId ? { ...p, brandId } : p));
        }
        return [
          ...old,
          {
            pageId,
            pageName: matchingPage.name,
            userPageTokenId: 0,
            userSocialTokenId,
            connectedAtUtc: new Date().toISOString(),
            isActive: true,
            isConnected: true,
            brandId,
            loginMethod: "facebook" as const,
          },
        ];
      });

      setSelectedPages((prev) => new Set(prev).add(pageId));
    } catch {
      queryClient.setQueryData(["facebook-all-connected-pages"], previousConnectedPages);
    } finally {
      setConnectingPageId(null);
    }
  };

  const nextStep = steps.find((s) => s.step === currentStep + 1);
  const nextPath = nextStep?.path ?? steps[steps.length - 1].path;

  const handleContinue = async () => {
    completeStep(currentStep);

    // Invalidate and re-fetch so ownership step always shows current state
    if (brandId) {
      await queryClient.invalidateQueries({ queryKey: ["brand", brandId, "connected-pages"] });
      await queryClient.fetchQuery({
        queryKey: ["brand", brandId, "connected-pages"],
        queryFn: () => getConnectedPages(brandId),
      });
    }

    navigateWithTransition(nextPath);
  };

  const handlePrevious = () => {
    navigateWithTransition(getPreviousPathForFlow(pathname ?? "", steps));
  };

  const hasSelectedPages = selectedPages.size > 0 || connectedToCurrentBrand.length > 0;

  return (
    <div>
      <OnboardingPageHeader
        title={<>Select pages for {brandName}</>}
        description="Choose which pages or accounts you want Aisha to manage. You can add or remove them later."
        align="left"
      />

      <div className="space-y-6 mt-8">
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-white/10">
                <div className="w-10 h-10 rounded-full bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 rounded bg-muted" />
                  <div className="h-3 w-20 rounded bg-muted" />
                </div>
                <div className="w-5 h-5 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : allPages?.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No pages or accounts found. Please go back and connect a social account with page access.
            </p>
          </div>
        ) : (
          <>
            {connectedToCurrentBrand.length > 0 && (
              <motion.div
                className="space-y-3"
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <h3 className="text-sm font-medium text-foreground">
                  Connected to {brandName} ({connectedToCurrentBrand.length})
                </h3>
                <AnimatePresence mode="popLayout">
                  {connectedToCurrentBrand.map((page) => {
                    const directLoginMethod =
                      page.login_method?.toLowerCase() === "instagram"
                        ? "instagram"
                        : page.login_method?.toLowerCase() === "tiktok"
                          ? "tiktok"
                          : undefined;
                    return (
                      <motion.div
                        key={`connected-${page.id}`}
                        layout
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 16, transition: { duration: 0.15 } }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                      >
                        <SocialPageRow
                          page={page}
                          gradientIndex={0}
                          action={
                            <Button
                              variant="outline"
                              size="lg"
                              onClick={() => handleDeselectPage(page.id, page.userSocialTokenId, directLoginMethod)}
                              disabled={disconnectingPageId === page.id}
                              className="rounded-lg px-4 border-0 text-primary bg-primary/10 hover:bg-destructive/10 hover:text-destructive"
                              data-testid="deselect-page-button"
                            >
                              {disconnectingPageId === page.id ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin mr-1" />
                                  Removing...
                                </>
                              ) : (
                                <>
                                  <Check className="w-5 h-5 mr-1" />
                                  Selected
                                </>
                              )}
                            </Button>
                          }
                        />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}

            <div className="space-y-3">
              {connectedToCurrentBrand.length > 0 && availablePages.length > 0 && (
                <h3 className="text-sm font-medium text-foreground">
                  Available pages and accounts ({availablePages.length})
                </h3>
              )}

              {groupedAvailablePages.length === 0 ? (
                <div className="space-y-6">
                  {/* Accounts Connected to Other Brands */}
                  {connectedToOtherBrands.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-sm font-medium text-foreground">
                        Used in other {uniqueBrandCount === 1 ? "brand" : `brands (${uniqueBrandCount})`}
                      </h3>
                      <div className="space-y-2">
                        {connectedToOtherBrands.map((page, index) => {
                          const loginMethod = page.login_method?.toLowerCase();
                          const directLoginMethod =
                            loginMethod === "instagram" || loginMethod === "tiktok"
                              ? (loginMethod as "instagram" | "tiktok")
                              : undefined;

                          const PlatformLogo =
                            loginMethod === "tiktok"
                              ? TikTokLogo
                              : loginMethod === "instagram"
                                ? InstagramLogo
                                : FacebookLogo;

                          const avatarUrl =
                            page.picture?.data?.url ??
                            (loginMethod !== "instagram" && loginMethod !== "tiktok"
                              ? getFacebookPageProfileUrl(page.id, "small")
                              : undefined);

                          // Find the brand this page is connected to
                          const connectedPage = connectedPages?.find((cp) =>
                            loginMethod === "instagram"
                              ? cp.instagramUsername === page.username
                              : cp.pageId === page.id,
                          );
                          const connectedBrandId = connectedPage?.brandId;
                          const connectedBrandName = connectedBrandId
                            ? (brandMap.get(connectedBrandId)?.name ?? "Unknown Brand")
                            : "Unknown Brand";

                          return (
                            <motion.div
                              key={page.id}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl bg-amber-50/50 dark:bg-amber-500/5 border border-amber-200/50 dark:border-amber-500/10"
                            >
                              <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
                                <div className="relative flex-shrink-0">
                                  <div
                                    className={cn(
                                      "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-white font-semibold shadow-sm border",
                                      "text-base sm:text-lg",
                                      AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length],
                                    )}
                                  >
                                    {avatarUrl ? (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        src={avatarUrl}
                                        alt={page.name}
                                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
                                        referrerPolicy="no-referrer"
                                      />
                                    ) : (
                                      <PlatformLogo className="h-5 w-5 sm:h-6 sm:w-6" />
                                    )}
                                  </div>
                                  <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white dark:bg-black/40 shadow-sm flex items-center justify-center">
                                    <PlatformLogo className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                  </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-foreground text-sm sm:text-base truncate">
                                    {page.name}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 mt-0.5">
                                    {/* Show username for Instagram, platform type for others */}
                                    {loginMethod === "instagram" ? (
                                      <span className="text-xs text-muted-foreground truncate">
                                        @{page.username ?? page.id}
                                      </span>
                                    ) : (
                                      <span className="text-xs text-muted-foreground capitalize">
                                        {loginMethod === "tiktok" ? "TikTok" : "Facebook Page"}
                                      </span>
                                    )}
                                    <span className="text-xs text-muted-foreground hidden sm:inline">•</span>
                                    <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                                      Connected to <span className="font-medium italic">"{connectedBrandName}"</span>
                                    </span>
                                  </div>
                                </div>
                              </div>
                              {connectedBrandId && connectedBrandId > 0 && (
                                <Button
                                  onClick={() =>
                                    handleDisconnectClick(
                                      page.id,
                                      page.userSocialTokenId,
                                      directLoginMethod ?? "page",
                                      page.name,
                                      connectedBrandId,
                                    )
                                  }
                                  disabled={isDisconnecting}
                                  variant="outline"
                                  size="sm"
                                  className="rounded-lg border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 hover:border-red-300 dark:hover:border-red-500/30 transition-all w-full sm:w-auto flex-shrink-0"
                                >
                                  {isDisconnecting && disconnectTarget?.id === page.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <>
                                      <Unlink className="w-3.5 h-3.5" />
                                      <span className="sm:inline">Disconnect</span>
                                    </>
                                  )}
                                </Button>
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Connect Another Account Button */}
                  <div className="text-center py-10 bg-[#F7F7F7] dark:bg-white/10 rounded-xl space-y-5">
                    <div className="space-y-2">
                      {availablePages.length > 0 || connectedToCurrentBrand.length > 0 ? (
                        <>
                          <p className="text-foreground font-medium">All accounts connected</p>
                          <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                            All available pages are already added to this brand. Connect another platform to add more.
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-foreground font-medium">No other pages or accounts available right now</p>
                          <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                            That&apos;s okay! Connect another platform or add more pages to unlock full control over
                            your social presence.
                          </p>
                        </>
                      )}
                    </div>
                    <Button
                      onClick={() => navigateWithTransition("/onboarding/platform")}
                      className="text-white rounded-xl h-11 px-6 font-medium shadow-md hover:shadow-lg transition-all"
                    >
                      Connect Another Account
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                groupedAvailablePages.map((group, groupIndex) => {
                  const loginMethod = group.pages[0]?.login_method?.toLowerCase();
                  const directLoginMethod =
                    loginMethod === "instagram" || loginMethod === "tiktok"
                      ? (loginMethod as "instagram" | "tiktok")
                      : undefined;
                  const isDirectLogin = !!directLoginMethod;
                  const isFacebookLogin = !isDirectLogin;

                  const GroupLogo =
                    loginMethod === "tiktok" ? TikTokLogo : loginMethod === "instagram" ? InstagramLogo : FacebookLogo;

                  const itemLabel = isFacebookLogin
                    ? group.pages.length === 1
                      ? "page"
                      : "pages"
                    : group.pages.length === 1
                      ? "account"
                      : "accounts";

                  return (
                    <motion.div
                      key={group.userSocialTokenId}
                      className="space-y-3"
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                    >
                      <div className="flex items-center gap-2 pt-2">
                        <GroupLogo className={cn("w-4 h-4", isFacebookLogin && "text-[#1877F2]")} />
                        <span className="text-sm font-medium text-foreground">{group.accountName}</span>
                        <span className="text-xs text-muted-foreground">
                          ({group.pages.length} {itemLabel})
                        </span>
                      </div>

                      <AnimatePresence mode="popLayout">
                        {group.pages.map((page, pageIndex) => {
                          const isSelected = selectedPages.has(page.id);
                          const isConnectingPage = connectingPageId === page.id;

                          return (
                            <motion.div
                              key={`${page.userSocialTokenId}-${page.id}`}
                              layout
                              initial={{ opacity: 0, x: -16 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 16, transition: { duration: 0.15 } }}
                              transition={{ duration: 0.2, ease: "easeOut" }}
                            >
                              <SocialPageRow
                                page={page}
                                gradientIndex={groupIndex + pageIndex}
                                className="transition-all"
                                style={{ opacity: isSelected ? 0.4 : 1 }}
                                action={
                                  <Button
                                    size="lg"
                                    variant={"outline"}
                                    onClick={() => handleSelectPage(page.id, page.userSocialTokenId, directLoginMethod)}
                                    disabled={isConnectingPage}
                                    className={cn(
                                      "rounded-lg px-8 border-0 text-white bg-primary hover:bg-[#EF4444] hover:text-white hover:scale-105 hover:opacity-90",
                                    )}
                                  >
                                    {isConnectingPage ? (
                                      <>
                                        <Loader2 className="w-4 h-4 animate-spin mr-1" />
                                        Selecting...
                                      </>
                                    ) : isSelected ? (
                                      <>
                                        <Check className="w-4 h-4 mr-1" />
                                        Selected
                                      </>
                                    ) : (
                                      "Select"
                                    )}
                                  </Button>
                                }
                              />
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </motion.div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>

      {/* Footer Buttons */}
      <div className="flex gap-3 mt-8">
        <Button variant="outline" onClick={handlePrevious} className="h-12 px-6 rounded-xl border-gray-200">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>
        <Button
          onClick={handleContinue}
          disabled={!hasSelectedPages}
          className="flex-1 h-12 rounded-xl hover:opacity-90"
        >
          Continue
          <DoubleArrow className="w-3 h-3 ml-2" />
        </Button>
      </div>

      {/* Disconnect Confirmation Dialog */}
      <AlertDialog open={disconnectTarget !== null} onOpenChange={(open) => !open && setDisconnectTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {disconnectTarget
                ? DISCONNECT_CONFIG[disconnectTarget.type].title(
                    brandMap.get(disconnectTarget.connectedBrandId)?.name ?? "Brand",
                  )
                : ""}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {disconnectTarget
                ? DISCONNECT_CONFIG[disconnectTarget.type].description(
                    brandMap.get(disconnectTarget.connectedBrandId)?.name ?? "that brand",
                  )
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDisconnectConfirm(e);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDisconnecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Disconnecting...
                </>
              ) : (
                "Disconnect"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
