"use client";

import { useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { AlertCircle, CheckCircle2, ExternalLink, Link2, Loader2, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TiktokLogo from "@/assets/logos/tiktok";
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
import { Badge } from "@/components/ui/badge";
import { useBrandContext } from "@/context/brand-context";
import { useConnectedPages as useBrandConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import { getConnectedPages } from "@/features/brand/services/brand.service";
import type { ConnectedPage } from "@/features/brand/types";
import { PagesSkeleton } from "@/features/brand-settings/components/skeletons/pages-skeleton";
import { AVATAR_GRADIENTS, DISCONNECT_CONFIG } from "@/features/brand-settings/constants/pages";
import type {
  AvailableAccountGroup,
  ConnectedAccountGroup,
  DisconnectTarget,
  ToggleFeature,
} from "@/features/brand-settings/types";
import { useAutomationStatus } from "@/features/dashboard/hooks/use-automation-status";
import { useToggleAutomation } from "@/features/dashboard/hooks/use-toggle-automation";
import type { PageAutomationStatus } from "@/features/dashboard/types";
import type { PageDataPlatform } from "@/features/social/collected-posts/services/collected-posts.service";
import { PageConnectedDialog } from "@/features/social-connections/components/page-connected-dialog";
import { useAllConnectedPages } from "@/features/social-connections/facebook/hooks/use-all-connected-pages";
import { useAllFacebookPages } from "@/features/social-connections/facebook/hooks/use-all-facebook-pages";
import { useConnectPageToBrand } from "@/features/social-connections/facebook/hooks/use-connect-page-to-brand";
import { useToggleConnectedPage } from "@/features/social-connections/facebook/hooks/use-social-media-toggle";
import { getConnectedPages as getConnectedPagesByToken } from "@/features/social-connections/facebook/services/facebook-pages.service";
import { useConnectInstagram } from "@/features/social-connections/instagram/hooks/use-connect-instagram";
import { useDisconnectInstagram } from "@/features/social-connections/instagram/hooks/use-disconnect-instagram";
import {
  useAllInstagramAccounts,
  useInstagramAccountsByBrand,
} from "@/features/social-connections/instagram/hooks/use-instagram-accounts";
import { useConnectTikTokToBrand } from "@/features/social-connections/tiktok/hooks/use-connect-tiktok-to-brand";
import { useDisconnectTikTokToBrand } from "@/features/social-connections/tiktok/hooks/use-disconnect-tiktok-to-brand";
import { cn } from "@/lib/utils";
import { AvailableAccountCard } from "./available-account-card";
import { ConnectedAccountCard } from "./connected-account-card";

interface ConnectedDialogState {
  open: boolean;
  platform: PageDataPlatform | null;
  userPageTokenId: number | null;
  pageName: string | null;
  profilePictureUrl?: string | null;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function Pages() {
  const [connectingPageId, setConnectingPageId] = useState<string | null>(null);
  const [connectingIgTokenId, setConnectingIgTokenId] = useState<number | null>(null);
  const [connectingTiktokTokenId, setConnectingTiktokTokenId] = useState<number | null>(null);
  const [disconnectTarget, setDisconnectTarget] = useState<DisconnectTarget | null>(null);
  const [connectionError, setConnectionError] = useState<{
    pageId: string;
    message: string;
  } | null>(null);
  const [connectedDialog, setConnectedDialog] = useState<ConnectedDialogState>({
    open: false,
    platform: null,
    userPageTokenId: null,
    pageName: null,
  });

  const { selectedBrand } = useBrandContext();
  const brandId = selectedBrand?.brandId;

  const { data: allPages, isLoading: isLoadingPages } = useAllFacebookPages();
  const { data: connectedPages, isLoading: isLoadingConnected } = useAllConnectedPages();
  const { data: igDirectAccounts, isLoading: isLoadingIgDirect } = useInstagramAccountsByBrand(brandId);
  const { data: allIgAccounts, isLoading: isLoadingAllIg } = useAllInstagramAccounts();
  const connectPageToBrand = useConnectPageToBrand();
  const connectInstagram = useConnectInstagram();
  const disconnectInstagram = useDisconnectInstagram();
  const toggleConnectedPage = useToggleConnectedPage();
  const connectTiktok = useConnectTikTokToBrand();
  const disconnectTiktok = useDisconnectTikTokToBrand();
  const queryClient = useQueryClient();
  useBrandConnectedPages(brandId); // keep cache warm for other consumers
  const { data: automationStatus } = useAutomationStatus({ brandId });
  const { toggleMutation, isTogglingFor } = useToggleAutomation();

  const isLoading = isLoadingPages || isLoadingConnected || isLoadingIgDirect || isLoadingAllIg;

  // Separate pages: connected to this brand vs available (no brandId)
  const { connectedToCurrentBrand, availablePages } = useMemo(() => {
    if (!allPages) return { connectedToCurrentBrand: [], availablePages: [] };

    const connectedToCurrent: typeof allPages = [];
    const available: typeof allPages = [];

    allPages.forEach((page) => {
      // Skip Instagram-direct pages and TikTok - they're handled separately
      if (["instagram", "tiktok"].includes(page.login_method)) return;

      const connectedPage = connectedPages?.find((cp) => cp.pageId === page.id);
      if (connectedPage?.brandId === brandId) {
        connectedToCurrent.push(page);
      } else if (!connectedPage?.brandId) {
        available.push(page);
      }
    });

    return {
      connectedToCurrentBrand: connectedToCurrent,
      availablePages: available,
    };
  }, [allPages, connectedPages, brandId]);

  // Group available pages by account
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

    return Array.from(groups.entries()).map(([userSocialTokenId, { accountName, pages }]) => ({
      userSocialTokenId,
      accountName,
      pages,
    }));
  }, [availablePages]);

  // Connected IG accounts: from brand-specific endpoint
  const connectedIgAccounts = useMemo(() => {
    if (!igDirectAccounts) return [];
    return igDirectAccounts.filter((acc) => acc.brandId === brandId);
  }, [igDirectAccounts, brandId]);

  // Available IG accounts: from the global endpoint, filtered for unassigned accounts
  const availableIgAccounts = useMemo(() => {
    if (!allIgAccounts) return [];
    return allIgAccounts.filter((acc) => !acc.brandId);
  }, [allIgAccounts]);

  // Separate TikTok accounts: connected to this brand vs available (no brandId)
  const { connectedTiktokAccounts, availableTiktokAccounts } = useMemo(() => {
    const connectedTiktokAccounts: typeof allPages = [];
    const availableTiktokAccounts: typeof allPages = [];

    if (!allPages) return { connectedTiktokAccounts, availableTiktokAccounts };

    allPages.forEach((page) => {
      if (page.login_method !== "tiktok") return;

      const connectedPage = connectedPages?.find((cp) => cp.pageId === page.id);
      if (connectedPage?.brandId === brandId) {
        connectedTiktokAccounts.push(page);
      } else if (!connectedPage?.brandId) {
        availableTiktokAccounts.push(page);
      }
    });

    return { connectedTiktokAccounts, availableTiktokAccounts };
  }, [allPages, connectedPages, brandId]);

  const getPageStatus = (pageId: string): PageAutomationStatus | undefined => {
    const cp = connectedPages?.find((c) => c.pageId === pageId);
    if (!cp) return undefined;
    return automationStatus?.pageStatuses?.find((s) => s.userPageTokenId === cp.userPageTokenId);
  };

  const getIgPageStatus = (platformUserName: string): PageAutomationStatus | undefined => {
    return automationStatus?.pageStatuses?.find((s) => s.pageName === `@${platformUserName}`);
  };

  const handleToggleByTokenId = (
    userPageTokenId: number,
    feature: "generation" | "publish" | "reply" | "all",
    newValue: boolean,
    currentStatus?: PageAutomationStatus,
  ) => {
    if (!brandId) return;
    if (feature === "all") {
      toggleMutation.mutate({
        brandId,
        userPageTokenId,
        enableAutoGeneration: newValue,
        enableAutoPublish: newValue,
        enableAutoReply: newValue,
      });
    } else {
      toggleMutation.mutate({
        brandId,
        userPageTokenId,
        enableAutoGeneration: feature === "generation" ? newValue : (currentStatus?.isAutoGenerationEnabled ?? false),
        enableAutoPublish: feature === "publish" ? newValue : (currentStatus?.isAutoPublishEnabled ?? false),
        enableAutoReply: feature === "reply" ? newValue : (currentStatus?.isAutoReplyPublishForComment ?? false),
      });
    }
  };

  const hasConnectedPages = connectedToCurrentBrand.length > 0;
  const hasConnectedIg = connectedIgAccounts.length > 0;
  const hasConnectedTiktok = connectedTiktokAccounts.length > 0;
  const totalConnected = connectedToCurrentBrand.length + connectedIgAccounts.length + connectedTiktokAccounts.length;
  const hasAnyConnected = totalConnected > 0;
  // Platform icons to show in the header - based on connected or available accounts
  const headerPlatformIcons = useMemo(() => {
    const icons: {
      key: string;
      Icon: React.ComponentType<{ className?: string }>;
    }[] = [];
    if (hasConnectedPages || groupedAvailablePages.length > 0) icons.push({ key: "facebook", Icon: FacebookLogo });
    if (hasConnectedIg || availableIgAccounts.length > 0) icons.push({ key: "instagram", Icon: InstagramLogo });
    if (hasConnectedTiktok || availableTiktokAccounts.length > 0) icons.push({ key: "tiktok", Icon: TiktokLogo });
    return icons;
  }, [
    hasConnectedPages,
    hasConnectedIg,
    hasConnectedTiktok,
    groupedAvailablePages.length,
    availableIgAccounts.length,
    availableTiktokAccounts.length,
  ]);

  const resolveAndOpenDialog = async (
    platform: PageDataPlatform,
    matcher: (page: ConnectedPage, loginMethod: string) => boolean,
    getName: (page: ConnectedPage) => string,
    fallbackName?: string,
    profilePictureUrl?: string | null,
  ) => {
    if (!brandId) return;
    try {
      const freshTokens = await queryClient.fetchQuery({
        queryKey: ["brand", brandId, "connected-pages"],
        queryFn: () => getConnectedPages(brandId),
        staleTime: 0,
      });
      const flat = freshTokens.flatMap((token) =>
        token.connectedPages.map((page) => ({ page, loginMethod: token.loginMethod })),
      );
      const entry = flat.find(({ page, loginMethod }) => matcher(page, loginMethod));
      setConnectedDialog({
        open: true,
        platform,
        userPageTokenId: entry?.page.userPageTokenId ?? null,
        pageName: entry ? getName(entry.page) : (fallbackName ?? null),
        profilePictureUrl: profilePictureUrl ?? null,
      });
    } catch {
      setConnectedDialog({
        open: true,
        platform,
        userPageTokenId: null,
        pageName: fallbackName ?? null,
        profilePictureUrl: profilePictureUrl ?? null,
      });
    }
  };

  const handleConnectPage = async (pageId: string, userSocialTokenId: number) => {
    if (!brandId) return;
    setConnectingPageId(pageId);
    setConnectionError(null);
    try {
      await connectPageToBrand.mutateAsync({
        pageId,
        userSocialTokenId,
        brandId,
      });
      resolveAndOpenDialog(
        "facebook",
        (page) => page.pageId === pageId,
        (page) => page.pageName,
        undefined,
        `https://graph.facebook.com/v19.0/${pageId}/picture?type=large`,
      );
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;
      const isAlreadyConnected =
        typeof axiosError?.response?.data?.message === "string" &&
        axiosError.response.data.message.toLowerCase().includes("already connected");

      if (isAlreadyConnected) {
        setConnectionError({
          pageId,
          message: axiosError?.response?.data?.message || "",
        });
      }
    } finally {
      setConnectingPageId(null);
    }
  };

  const resolvePageTokenId = async (userSocialTokenId: number) => {
    try {
      const pages = await queryClient.fetchQuery({
        queryKey: ["connected-pages-by-token", userSocialTokenId],
        queryFn: () => getConnectedPagesByToken(userSocialTokenId),
        staleTime: 0,
      });
      return pages.find((p) => p.loginMethod === "tiktok")?.userPageTokenId ?? null;
    } catch {
      return null;
    }
  };

  const handleConnectIg = async (
    userSocialTokenId: number,
    platformUserName: string,
    profilePictureUrl?: string | null,
  ) => {
    if (!brandId) return;
    setConnectingIgTokenId(userSocialTokenId);
    try {
      await connectInstagram.mutateAsync({ userSocialTokenId, brandId });
      // Instagram Direct accounts are not returned by /SocialMedia/GetConnectedPages,
      // so we use resolveAndOpenDialog which queries /Brand/{id}/connected-pages instead.
      resolveAndOpenDialog(
        "instagram",
        (page) => page.userSocialTokenId === userSocialTokenId,
        (page) => page.pageName || `@${platformUserName}`,
        `@${platformUserName}`,
        profilePictureUrl,
      );
    } finally {
      setConnectingIgTokenId(null);
    }
  };

  const handleConnectTiktok = async (userSocialTokenId: number, name: string, profilePictureUrl?: string | null) => {
    if (!brandId) return;
    setConnectingTiktokTokenId(userSocialTokenId);
    try {
      await connectTiktok.mutateAsync({ userSocialTokenId, brandId });
      const userPageTokenId = await resolvePageTokenId(userSocialTokenId);
      setConnectedDialog({
        open: true,
        platform: "tiktok",
        userPageTokenId,
        pageName: name,
        profilePictureUrl: profilePictureUrl ?? null,
      });
    } finally {
      setConnectingTiktokTokenId(null);
    }
  };

  const handleDisconnectConfirm = async () => {
    if (!disconnectTarget || !brandId) return;
    try {
      switch (disconnectTarget.type) {
        case "page":
          await toggleConnectedPage.mutateAsync(disconnectTarget.id);
          toast.success("Page Disconnected", {
            description: "The page has been removed from this brand.",
          });
          break;
        case "instagram":
          if (disconnectTarget.userSocialTokenId) {
            await disconnectInstagram.mutateAsync({
              userSocialTokenId: disconnectTarget.userSocialTokenId,
              brandId,
            });
            toast.success("Instagram Account Disconnected", {
              description: "The account has been removed from this brand.",
            });
          }
          break;
        case "tiktok":
          if (disconnectTarget.userSocialTokenId) {
            await disconnectTiktok.mutateAsync({
              userSocialTokenId: disconnectTarget.userSocialTokenId,
              brandId,
            });
            // Toast is handled by useDisconnectTikTokToBrand hook
          }
          break;
      }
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
    (disconnectTarget?.type === "tiktok" && disconnectTiktok.isPending);

  // Build normalized connected accounts grouped by platform
  const connectedAccountGroups: ConnectedAccountGroup[] = [];

  if (hasConnectedPages) {
    connectedAccountGroups.push({
      label: "Facebook",
      colorClass: "text-[#1877F2]",
      type: "Pages",
      items: connectedToCurrentBrand.map((page, index) => {
        const status = getPageStatus(page.id);
        const cp = connectedPages?.find((c) => c.pageId === page.id);
        const tokenId = cp?.userPageTokenId;
        return {
          key: page.id,
          name: page.name,
          avatarUrl:
            page.login_method?.toLowerCase() === "instagram" || page.id.startsWith("ig-direct-")
              ? page.instagram_business_account?.profile_picture_url
              : (page.picture?.data?.url ?? `https://graph.facebook.com/v19.0/${page.id}/picture?type=large`),
          avatarFallbackClass: AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length],
          PlatformIcon: FacebookLogo,
          badge: page.instagram_business_account ? (
            <Badge variant="secondary" className="mt-1 text-xs">
              <InstagramLogo className="h-3 w-3 mr-1" />@{page.instagram_business_account.username}
            </Badge>
          ) : undefined,
          status,
          pageTokenId: tokenId,
          onToggle: (feature: ToggleFeature, newValue: boolean) => {
            if (tokenId) handleToggleByTokenId(tokenId, feature, newValue, status);
          },
          onDisconnect: () => setDisconnectTarget({ type: "page", id: page.id }),
          isDisconnecting:
            disconnectTarget?.type === "page" && disconnectTarget.id === page.id && toggleConnectedPage.isPending,
          cardTestId: `connected-page-card-${page.id}`,
          automationMasterTestId: `page-automation-master-${page.id}`,
          disconnectTestId: `disconnect-page-${page.id}`,
          featureToggleIdSuffix: page.id,
        };
      }),
    });
  }

  if (hasConnectedIg) {
    connectedAccountGroups.push({
      label: "Instagram",
      colorClass: "text-[#E1306C]",
      type: "Accounts",
      items: connectedIgAccounts.map((account) => {
        const status = getIgPageStatus(account.platformUserName);
        const tokenId = status?.userPageTokenId;
        return {
          key: `ig-${account.userSocialTokenId}`,
          name: `@${account.platformUserName || "unknown"}`,
          subtitle: "Connected via Instagram Login",
          avatarUrl: account.platformProfilePicUrl,
          avatarFallbackClass: "bg-gradient-to-br from-purple-500 to-pink-500",
          PlatformIcon: InstagramLogo,
          status,
          pageTokenId: tokenId,
          onToggle: (feature: ToggleFeature, newValue: boolean) => {
            if (tokenId) handleToggleByTokenId(tokenId, feature, newValue, status);
          },
          onDisconnect: () =>
            setDisconnectTarget({
              type: "instagram",
              id: String(account.userSocialTokenId),
              userSocialTokenId: account.userSocialTokenId,
            }),
          isDisconnecting:
            disconnectTarget?.type === "instagram" &&
            disconnectTarget.id === String(account.userSocialTokenId) &&
            disconnectInstagram.isPending,
          cardTestId: "connected-ig-account-card",
          automationMasterTestId: `ig-automation-master-${account.userSocialTokenId}`,
          disconnectTestId: "disconnect-ig-button",
          featureToggleIdSuffix: `ig-${account.userSocialTokenId}`,
        };
      }),
    });
  }

  if (hasConnectedTiktok) {
    connectedAccountGroups.push({
      label: "TikTok",
      colorClass: "text-[#000000] dark:text-[#FFFFFF]",
      type: "Accounts",
      items: connectedTiktokAccounts.map((page) => {
        const status = getPageStatus(page.id);
        const cp = connectedPages?.find((c) => c.pageId === page.id);
        const tokenId = cp?.userPageTokenId;
        return {
          key: `tiktok-${page.id}`,
          name: page.name || "unknown",
          subtitle: "Connected via TikTok",
          avatarUrl: page.picture?.data?.url,
          avatarFallbackClass: "bg-gradient-to-br from-gray-800 to-gray-900",
          PlatformIcon: TiktokLogo,
          status,
          pageTokenId: tokenId,
          onToggle: (feature: ToggleFeature, newValue: boolean) => {
            if (tokenId) handleToggleByTokenId(tokenId, feature, newValue, status);
          },
          onDisconnect: () =>
            setDisconnectTarget({
              type: "tiktok",
              id: page.id,
              userSocialTokenId: page.userSocialTokenId,
            }),
          isDisconnecting:
            disconnectTarget?.type === "tiktok" && disconnectTarget.id === page.id && disconnectTiktok.isPending,
          cardTestId: "connected-tiktok-account-card",
          automationMasterTestId: `tiktok-automation-master-${page.id}`,
          disconnectTestId: "disconnect-tiktok-button",
          featureToggleIdSuffix: `tiktok-${page.id}`,
        };
      }),
    });
  }

  // Build normalized available accounts grouped by platform
  const availableAccountGroups: AvailableAccountGroup[] = [];

  if (groupedAvailablePages.length > 0) {
    const fbItems: AvailableAccountGroup["items"] = [];
    groupedAvailablePages.forEach((group, groupIndex) => {
      group.pages.forEach((page, pageIndex) => {
        fbItems.push({
          key: `${page.userSocialTokenId}-${page.id}`,
          name: page.name,
          avatarUrl:
            page.login_method?.toLowerCase() === "instagram" || page.id.startsWith("ig-direct-")
              ? page.instagram_business_account?.profile_picture_url
              : (page.picture?.data?.url ?? `https://graph.facebook.com/v19.0/${page.id}/picture?type=large`),
          avatarFallbackClass: AVATAR_GRADIENTS[(groupIndex + pageIndex) % AVATAR_GRADIENTS.length],
          PlatformIcon: FacebookLogo,
          badge: page.instagram_business_account ? (
            <Badge variant="secondary" className="mt-1 text-xs max-w-full truncate">
              <InstagramLogo className="h-3 w-3 mr-1 shrink-0" />@{page.instagram_business_account.username}
            </Badge>
          ) : undefined,
          onConnect: () => handleConnectPage(page.id, page.userSocialTokenId),
          isConnecting: connectingPageId === page.id,
          connectButtonClass: "bg-[#1877F2] hover:bg-[#1877F2]/90 text-white w-full xl:w-auto",
          cardTestId: `available-page-card-${page.id}`,
          errorMessage: connectionError?.pageId === page.id ? connectionError.message : undefined,
          accountGroup:
            pageIndex === 0
              ? {
                  name: group.accountName,
                  totalPages: group.pages.length,
                  PlatformIcon: FacebookLogo,
                }
              : undefined,
        });
      });
    });

    availableAccountGroups.push({
      label: "Facebook",
      colorClass: "text-[#1877F2]",
      type: "Pages",
      count: availablePages.length,
      items: fbItems,
    });
  }

  if (availableIgAccounts.length > 0) {
    availableAccountGroups.push({
      label: "Instagram",
      colorClass: "text-[#E1306C]",
      type: "Accounts",
      count: availableIgAccounts.length,
      items: availableIgAccounts.map((account) => ({
        key: `ig-${account.userSocialTokenId}`,
        name: `@${account.platformUserName || "unknown"}`,
        subtitle: "via Instagram Login",
        avatarUrl: account.platformProfilePicUrl,
        avatarFallbackClass: "bg-gradient-to-br from-purple-500 to-pink-500",
        PlatformIcon: InstagramLogo,
        onConnect: () =>
          handleConnectIg(account.userSocialTokenId, account.platformUserName, account.platformProfilePicUrl),
        isConnecting: connectingIgTokenId === account.userSocialTokenId,
        connectButtonClass: "text-white",
        cardTestId: "available-ig-account-card",
      })),
    });
  }

  if (availableTiktokAccounts.length > 0) {
    availableAccountGroups.push({
      label: "TikTok",
      colorClass: "text-[#000000] dark:text-[#FFFFFF]",
      type: "Accounts",
      count: availableTiktokAccounts.length,
      items: availableTiktokAccounts.map((page) => ({
        key: page.id,
        name: page.name || "unknown",
        subtitle: "via TikTok",
        avatarUrl: page.picture?.data?.url,
        avatarFallbackClass: "bg-gradient-to-br from-gray-800 to-gray-900",
        PlatformIcon: TiktokLogo,
        onConnect: () => handleConnectTiktok(page.userSocialTokenId, page.name || "unknown", page.picture?.data?.url),
        isConnecting: connectingTiktokTokenId === page.userSocialTokenId,
        connectButtonClass: "text-white",
        cardTestId: "available-tiktok-account-card",
      })),
    });
  }

  // Loading state
  if (isLoading) {
    return <PagesSkeleton />;
  }

  const hasNoAccounts = (!allPages || allPages.length === 0) && (!igDirectAccounts || igDirectAccounts.length === 0);

  // No pages or accounts available at all
  if (hasNoAccounts) {
    return (
      <div className="bg-white/20 dark:bg-white/5 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col items-center justify-center gap-6 py-8">
          <div className="p-3 sm:p-4 rounded-full bg-amber-100 dark:bg-amber-900/20">
            <AlertCircle className="h-8 w-8 sm:h-10 sm:w-10 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-medium leading-none text-center capitalize">
              No Pages or Accounts Found
            </h2>
            <p className="text-sm font-normal leading-[140%] text-center text-muted-foreground">
              Please connect a Facebook or Instagram account first. Go to the Accounts step to get started.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="bg-white/20 dark:bg-white/5 rounded-3xl p-4 sm:p-6 md:p-8"
    >
      <div className="flex flex-col gap-6 sm:gap-8">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <div className="flex justify-center mb-4 sm:mb-6">
            <div className="relative">
              <motion.div
                animate={{ opacity: [0.15, 0.35, 0.15] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute inset-0 bg-primary/10 blur-2xl rounded-full scale-150"
              />
              <div className="relative flex items-center">
                {headerPlatformIcons.map(({ key, Icon }, index) => (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      delay: 0.15 + index * 0.1,
                      duration: 0.4,
                      ease: EASE,
                    }}
                    className={cn(
                      "bg-white/60 dark:bg-black/20 p-2 sm:p-3 md:p-4 !rounded-full shadow-lg border border-gray-100 dark:border-gray-700 backdrop-blur-sm",
                      index > 0 && "-ml-2 sm:-ml-3 md:-ml-4",
                    )}
                  >
                    <Icon className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14" />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          <div className="text-center space-y-3 max-w-xl mx-auto">
            <AnimatePresence mode="wait">
              {totalConnected > 0 ? (
                <motion.div
                  key="connected-header"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <div className="flex items-center justify-center gap-2">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        delay: 0.3,
                        type: "spring",
                        stiffness: 300,
                        damping: 20,
                      }}
                    >
                      <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                    </motion.div>
                    <h2 className="text-xl sm:text-2xl font-medium leading-none text-center capitalize">
                      {totalConnected === 1 ? "1 Account Connected" : `${totalConnected} Accounts Connected`}
                    </h2>
                  </div>
                  <p className="text-sm font-normal leading-[140%] text-center text-muted-foreground mt-3">
                    Manage the pages and accounts connected to this brand.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="no-connected-header"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <h2 className="text-xl sm:text-2xl font-medium leading-none text-center capitalize">
                    Connect Your Pages & Accounts
                  </h2>
                  <p className="text-sm font-normal leading-[140%] text-center text-muted-foreground mt-3">
                    Choose which Facebook pages and Instagram accounts you want to manage with AI-powered tools for this
                    brand.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* ── Connected Section ── */}
        <AnimatePresence>
          {hasAnyConnected && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="relative rounded-2xl border border-emerald-200 dark:border-emerald-800/40 bg-linear-to-b from-emerald-50/50 to-white/30 dark:from-emerald-950/20 dark:to-transparent p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 overflow-hidden"
            >
              {/* Subtle ambient glow */}
              <motion.div
                animate={{ opacity: [0.1, 0.25, 0.1] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-400/15 rounded-full blur-3xl pointer-events-none"
              />

              <div className="relative flex items-center gap-2.5 mb-1">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                    delay: 0.2,
                    type: "spring",
                    stiffness: 300,
                    damping: 20,
                  }}
                  className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/40"
                >
                  <Link2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </motion.div>
                <div>
                  <h3 className="text-base font-semibold text-foreground">Connected Accounts</h3>
                  <p className="text-xs text-muted-foreground max-sm:hidden">
                    Pages and accounts actively linked to this brand
                  </p>
                </div>
              </div>

              {connectedAccountGroups.map((group, groupIndex) => (
                <motion.div
                  key={`${group.label}-${group.type}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.1 + groupIndex * 0.1,
                    duration: 0.35,
                    ease: EASE,
                  }}
                  className="relative space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-px flex-1 bg-border/60" />
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/50 text-[11px] font-medium text-muted-foreground">
                      <span className={group.colorClass}>{group.label}</span>
                      <span className="text-muted-foreground/50">-</span>
                      {group.type}
                    </span>
                    <div className="h-px flex-1 bg-border/60" />
                  </div>
                  <div className="space-y-2.5">
                    {group.items.map((item, itemIndex) => (
                      <motion.div
                        key={item.key}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.35, ease: EASE, delay: itemIndex * 0.08 }}
                      >
                        <ConnectedAccountCard item={item} isTogglingFor={isTogglingFor} />
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Available Section ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: hasAnyConnected ? 0.2 : 0,
            duration: 0.45,
            ease: EASE,
          }}
          className="relative rounded-2xl border border-blue-200 dark:border-blue-800/40 bg-linear-to-b from-blue-50/50 to-white/30 dark:from-blue-950/20 dark:to-transparent p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 overflow-hidden"
        >
          {/* Subtle ambient glow */}
          <motion.div
            animate={{ opacity: [0.1, 0.25, 0.1] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2,
            }}
            className="absolute -top-12 -left-12 w-32 h-32 bg-blue-400/15 rounded-full blur-3xl pointer-events-none"
          />

          <div className="relative flex items-center gap-2.5 mb-1">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                delay: hasAnyConnected ? 0.35 : 0.2,
                type: "spring",
                stiffness: 300,
                damping: 20,
              }}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40"
            >
              <Plus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </motion.div>
            <div>
              <h3 className="text-base font-semibold text-foreground">Available Accounts</h3>
              <p className="text-xs text-muted-foreground">Pages and accounts ready to connect to this brand</p>
            </div>
          </div>

          {availableAccountGroups.length > 0 ? (
            <>
              {availableAccountGroups.map((group, groupIndex) => (
                <motion.div
                  key={`${group.label}-${group.type}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.1 + groupIndex * 0.1,
                    duration: 0.35,
                    ease: EASE,
                  }}
                  className="relative space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-px flex-1 bg-border/60" />
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/50 text-[11px] font-medium text-muted-foreground">
                      <span className={group.colorClass}>{group.label}</span>
                      <span className="text-muted-foreground/50">-</span>
                      {group.count} {group.type}
                    </span>
                    <div className="h-px flex-1 bg-border/60" />
                  </div>
                  <div className="space-y-2.5">
                    {group.items.map((item, itemIndex) => (
                      <motion.div
                        key={item.key}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.35, ease: EASE, delay: itemIndex * 0.08 }}
                      >
                        <AvailableAccountCard item={item} />
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ))}
              {/* CTA: Can't find your account? */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="relative text-center py-4 border-t border-dashed border-gray-200 dark:border-gray-700"
              >
                <p className="text-sm text-muted-foreground">Can't find your Account or Page? Add another account...</p>
                <Link
                  href="/settings"
                  className="inline-flex items-center gap-1.5 mt-2 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                >
                  Connect more accounts
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </motion.div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="relative text-center py-8"
            >
              <p className="text-sm text-muted-foreground">
                {hasAnyConnected
                  ? "Can't find your Account or Page? Add another account..."
                  : "No accounts available to connect."}
              </p>
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                Connect more accounts
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          )}
        </motion.div>
      </div>

      <PageConnectedDialog
        open={connectedDialog.open}
        onOpenChange={(open) => setConnectedDialog((prev) => ({ ...prev, open }))}
        brandId={brandId}
        userPageTokenId={connectedDialog.userPageTokenId}
        platform={connectedDialog.platform}
        pageName={connectedDialog.pageName}
        profilePictureUrl={connectedDialog.profilePictureUrl}
      />

      {/* Disconnect Confirmation Dialog */}
      <AlertDialog open={disconnectTarget !== null} onOpenChange={(open) => !open && setDisconnectTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {disconnectTarget ? DISCONNECT_CONFIG[disconnectTarget.type].title(selectedBrand?.name ?? "Brand") : ""}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {disconnectTarget
                ? DISCONNECT_CONFIG[disconnectTarget.type].description(selectedBrand?.name ?? "this brand")
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDisconnectConfirm}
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
    </motion.div>
  );
}
