"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleCheckBig,
  CircleDot,
  Link,
  Link2Off,
  Loader2,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useBrandContext } from "@/context/brand-context";
import { useBrands } from "@/features/brand/hooks/use-brands";
import type { Brand } from "@/features/brand/types";
import { PageConnectedDialog } from "@/features/social-connections/components/page-connected-dialog";
import { useAllConnectedPages } from "@/features/social-connections/facebook/hooks/use-all-connected-pages";
import { getConnectedPages as getConnectedPagesByToken } from "@/features/social-connections/facebook/services/facebook-pages.service";
import { useConnectTikTokToBrand } from "@/features/social-connections/tiktok/hooks/use-connect-tiktok-to-brand";
import { useDisconnectTikTokToAccount } from "@/features/social-connections/tiktok/hooks/use-disconnect-tiktok-to-account";
import { useDisconnectTikTokToBrand } from "@/features/social-connections/tiktok/hooks/use-disconnect-tiktok-to-brand";
import { useTikTokAuth } from "@/features/social-connections/tiktok/hooks/use-tiktok-auth";
import { useTikTokConnectionStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-connection-status";
import { getTikTokConnectionStatus } from "@/features/social-connections/tiktok/services/tiktok-auth.service";
import { cn } from "@/lib/utils";

interface TikTokAccountProps {
  onBack: () => void;
}

export default function TikTokAccount({ onBack }: TikTokAccountProps) {
  const queryClient = useQueryClient();
  const { selectedBrand } = useBrandContext();
  const [showBrandPicker, setShowBrandPicker] = useState(false);
  const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const [connectingToBrandId, setConnectingToBrandId] = useState<number | null>(null);
  const [connectedDialog, setConnectedDialog] = useState<{
    open: boolean;
    brandId: number | null;
    userPageTokenId: number | null;
    pageName: string | null;
    profilePictureUrl: string | null;
  }>({ open: false, brandId: null, userPageTokenId: null, pageName: null, profilePictureUrl: null });
  // Track the newly connected TikTok account after OAuth for brand linking
  const newlyConnectedTokenIdRef = useRef<number | null>(null);

  const { data: connectionStatus, isLoading: isLoadingConnection } = useTikTokConnectionStatus();
  const { data: brands, isLoading: isLoadingBrands } = useBrands({
    PageSize: 100,
  });

  // Fetch ALL connected pages across all brands to check if TikTok is linked to any brand
  const { data: allConnectedPages, isLoading: isLoadingAllConnectedPages } = useAllConnectedPages();

  const connectTikTokToBrand = useConnectTikTokToBrand();
  const disconnectTikTokToBrand = useDisconnectTikTokToBrand();
  const disconnectTikTokToAccount = useDisconnectTikTokToAccount();
  const tiktokAuth = useTikTokAuth({
    onAuthSuccess: async () => {
      // After successful OAuth, fetch the latest connection status
      // and show brand picker to link to a brand
      await queryClient.invalidateQueries({ queryKey: ["tiktok-connection-status"] });
      await queryClient.invalidateQueries({ queryKey: ["facebook-all-connected-pages"] });

      // Fetch fresh connection status to get the new userSocialTokenId
      const freshStatus = await getTikTokConnectionStatus();

      if (freshStatus?.userSocialTokenId) {
        // Store the token ID for brand linking
        newlyConnectedTokenIdRef.current = freshStatus.userSocialTokenId;
        // Show brand picker modal to link to a brand
        setShowBrandPicker(true);
      }
    },
  });

  const isConnected = connectionStatus?.isConnected ?? false;
  const isConnecting = tiktokAuth.isPending;

  const brandMap = useMemo(() => new Map((brands ?? []).map((b) => [b.brandId, b])), [brands]);

  // Determine if the TikTok account is linked to ANY brand
  // Check all connected pages to find if this TikTok account has a brandId
  const linkedBrandInfo = useMemo(() => {
    if (!isConnected || !connectionStatus?.userSocialTokenId || !allConnectedPages) return null;

    // Find the TikTok account in all connected pages
    const tiktokPage = allConnectedPages.find(
      (page) => page.userSocialTokenId === connectionStatus.userSocialTokenId && page.loginMethod === "tiktok",
    );

    // If found and has a brandId, it's linked to a brand
    if (tiktokPage && tiktokPage.brandId !== null && tiktokPage.brandId !== undefined) {
      return {
        brandId: tiktokPage.brandId,
        brand: brandMap.get(tiktokPage.brandId),
      };
    }

    return null;
  }, [isConnected, connectionStatus?.userSocialTokenId, allConnectedPages, brandMap]);

  const isLinkedToAnyBrand = linkedBrandInfo !== null;

  const handleOpenBrandPicker = () => {
    // TikTok OAuth returns a new token per session, so we must re-authenticate
    // to get a fresh account token before showing the brand picker for linking.
    // This applies even if an account is already connected.
    tiktokAuth.proceedWithAuth();
  };

  const handleSelectBrand = async (brand: Brand) => {
    setShowBrandPicker(false);

    // If we're connecting an existing account to a brand
    if (isConnected && connectionStatus?.userSocialTokenId) {
      await handleConnectToBrand(brand, connectionStatus.userSocialTokenId);
    } else if (newlyConnectedTokenIdRef.current) {
      // Connect the newly authenticated account to the selected brand
      await handleConnectToBrand(brand, newlyConnectedTokenIdRef.current);
      newlyConnectedTokenIdRef.current = null;
    }
  };

  const handleSkipBrandLinking = () => {
    setShowBrandPicker(false);
    newlyConnectedTokenIdRef.current = null;
  };

  const handleConnectToBrandClick = () => {
    // In brand context, connect directly without showing the picker
    if (selectedBrand && connectionStatus?.userSocialTokenId) {
      handleConnectToBrand(selectedBrand, connectionStatus.userSocialTokenId);
      return;
    }
    // Otherwise, show the brand picker modal
    setShowBrandPicker(true);
  };

  const handleDisconnectClick = () => {
    setShowDisconnectDialog(true);
  };

  const handleDisconnect = async () => {
    if (!connectionStatus?.userSocialTokenId || !linkedBrandInfo?.brandId) return;
    try {
      await disconnectTikTokToBrand.mutateAsync({
        userSocialTokenId: connectionStatus.userSocialTokenId,
        brandId: linkedBrandInfo.brandId,
      });
      // Toast is handled by the hook
      setShowDisconnectDialog(false);
      queryClient.invalidateQueries({
        queryKey: ["facebook-all-connected-pages"],
      });
      queryClient.invalidateQueries({
        queryKey: ["brand", linkedBrandInfo.brandId, "connected-pages"],
      });
    } catch {
      // Error toast is handled by the hook
    }
  };

  const handleRemoveClick = () => {
    setShowRemoveDialog(true);
  };

  const handleRemoveAccount = async () => {
    if (!connectionStatus?.userSocialTokenId) return;

    try {
      await disconnectTikTokToAccount.mutateAsync({
        userSocialTokenId: connectionStatus.userSocialTokenId,
        // brandId is required by the API type but /tiktok/disconnect removes the account entirely
        // regardless of brand context. The backend uses this for query invalidation.
        brandId: selectedBrand?.brandId ?? 0,
      });
      // Toast is handled by the hook
      setShowRemoveDialog(false);
    } catch {
      // Error toast is handled by the hook
    }
  };

  const handleConnectToBrand = async (brand: Brand, userSocialTokenId: number) => {
    setConnectingToBrandId(brand.brandId);
    try {
      await connectTikTokToBrand.mutateAsync({
        userSocialTokenId,
        brandId: brand.brandId,
      });
      // Toast is handled by the hook
      queryClient.invalidateQueries({
        queryKey: ["brand", brand.brandId, "connected-pages"],
      });

      let userPageTokenId: number | null = null;
      try {
        const pages = await queryClient.fetchQuery({
          queryKey: ["connected-pages-by-token", userSocialTokenId],
          queryFn: () => getConnectedPagesByToken(userSocialTokenId),
          staleTime: 0,
        });
        userPageTokenId = pages.find((p) => p.loginMethod === "tiktok")?.userPageTokenId ?? null;
      } catch {
        // proceed without userPageTokenId
      }
      setConnectedDialog({
        open: true,
        brandId: brand.brandId,
        userPageTokenId,
        pageName: connectionStatus?.platformUserName || connectionStatus?.displayName || null,
        profilePictureUrl: connectionStatus?.platformProfilePicUrl ?? connectionStatus?.avatarUrl ?? null,
      });
    } catch {
      // Error toast is handled by the hook
    } finally {
      setConnectingToBrandId(null);
    }
  };

  if (isLoadingConnection || isLoadingAllConnectedPages) {
    return (
      <div className="flex flex-col h-[300px] items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading TikTok account...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer w-fit"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to platforms
      </button>

      {/* Header Section */}
      <div>
        <div className="flex justify-center mb-4 sm:mb-6 md:mb-8">
          <div className="relative">
            <div className="absolute inset-0 bg-black/5 blur-2xl rounded-full" />
            <div className="relative">
              <div className="bg-white/40 dark:bg-black/20 p-2 sm:p-3 md:p-4 !rounded-full shadow-lg border border-gray-100 dark:border-gray-700">
                <TikTokLogo className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14 fill-black dark:fill-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="text-center space-y-3 sm:space-y-4 max-w-xl mx-auto">
          {isConnected ? (
            <>
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
                <h2 className="text-2xl font-medium leading-none text-center capitalize">Account Connected</h2>
              </div>
              <p className="text-sm font-normal leading-[140%] text-center capitalize text-muted-foreground">
                Your TikTok account is connected. You can manage your connection below.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-medium leading-none text-center capitalize">Connect Your TikTok Account</h2>
              <p className="text-sm font-normal leading-[140%] text-center text-muted-foreground">
                Link your TikTok account to unlock AI-powered content creation and social media management.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Account Card */}
      {isConnected && connectionStatus && (
        <div className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {isLinkedToAnyBrand && linkedBrandInfo?.brand ? (
                <>
                  {linkedBrandInfo.brand.logoUrl ? (
                    <Image
                      src={linkedBrandInfo.brand.logoUrl}
                      alt={linkedBrandInfo.brand.name}
                      width={20}
                      height={20}
                      className="w-5 h-5 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-semibold text-primary shrink-0">
                      {linkedBrandInfo.brand.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <h3 className="text-xs sm:text-sm font-semibold text-muted-foreground tracking-wide">
                    Connected to {linkedBrandInfo.brand.name}
                  </h3>
                </>
              ) : (
                <h3 className="text-xs sm:text-sm font-semibold text-muted-foreground tracking-wide">
                  Not connected to a brand
                </h3>
              )}
            </div>
            <div className="rounded-2xl border border-border/40 bg-card/60 backdrop-blur-sm overflow-hidden">
              {/* Account info */}
              <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar className="w-10 h-10 sm:w-12 sm:h-12 shrink-0">
                    <AvatarImage
                      src={connectionStatus.platformProfilePicUrl ?? connectionStatus.avatarUrl ?? undefined}
                      alt={connectionStatus.platformUserName ?? "TikTok account avatar"}
                    />
                    <AvatarFallback className="bg-linear-to-br from-gray-800 to-black text-white text-sm sm:text-base font-semibold">
                      {connectionStatus.platformUserName?.charAt(0)?.toUpperCase() ??
                        connectionStatus.displayName?.charAt(0)?.toUpperCase() ??
                        "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h4 className="font-semibold text-sm sm:text-base truncate">
                      @{connectionStatus.platformUserName || connectionStatus.displayName || "unknown"}
                    </h4>
                  </div>
                </div>
                {isLinkedToAnyBrand ? (
                  <Badge variant="outline" className="rounded-full px-2.5 py-1 text-green-500 border-green-500/30">
                    <CircleCheckBig className="h-3.5 w-3.5" />
                    Linked
                  </Badge>
                ) : (
                  <Badge variant="outline" className="rounded-full px-2.5 py-1">
                    <CircleDot className="h-3.5 w-3.5" />
                    Not Linked
                  </Badge>
                )}
              </div>

              {/* Divider */}
              <div className="border-t border-border/40" />

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 px-4 sm:px-5 py-3">
                <Button
                  onClick={() => tiktokAuth.proceedWithAuth()}
                  disabled={isConnecting}
                  variant="ghost"
                  size="sm"
                  className="h-8 px-3 rounded-lg text-xs font-medium text-[#1877F2] hover:bg-[#1877F2]/10"
                  data-testid="reconnect-tiktok-button"
                >
                  {isConnecting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                  )}
                  Reconnect
                </Button>

                <div className="h-4 w-px bg-border/60" />

                {isLinkedToAnyBrand ? (
                  <Button
                    onClick={handleDisconnectClick}
                    disabled={disconnectTikTokToBrand.isPending}
                    variant="ghost"
                    size="sm"
                    className="h-8 px-3 rounded-lg text-xs font-medium text-orange-500 hover:text-foreground"
                    data-testid="disconnect-tiktok-button"
                  >
                    {disconnectTikTokToBrand.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                    ) : (
                      <Link2Off className="h-3.5 w-3.5 mr-1.5" />
                    )}
                    Unlink from Brand
                  </Button>
                ) : (
                  <Button
                    onClick={handleConnectToBrandClick}
                    disabled={connectingToBrandId !== null}
                    variant="ghost"
                    size="sm"
                    className="h-8 px-3 rounded-lg text-xs font-medium text-green-500 hover:bg-green-500/10"
                    data-testid="connect-tiktok-to-brand-button"
                  >
                    {connectingToBrandId !== null ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                    ) : (
                      <Link className="h-3.5 w-3.5 mr-1.5" />
                    )}
                    Link to Brand
                  </Button>
                )}

                <Button
                  onClick={handleRemoveClick}
                  disabled={disconnectTikTokToAccount.isPending}
                  variant="ghost"
                  size="sm"
                  className="h-8 px-3 rounded-lg text-xs font-medium text-destructive hover:bg-destructive/10"
                  data-testid="remove-tiktok-account-button"
                >
                  {disconnectTikTokToAccount.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                  )}
                  Remove
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Account Button */}
      <div className="flex flex-col items-center gap-4 sm:gap-6">
        <div className="flex flex-col gap-3 w-full max-w-lg">
          <Button
            onClick={handleOpenBrandPicker}
            disabled={isConnecting}
            variant={isConnected ? "outline" : "default"}
            className={cn(
              "w-full h-13 py-3.75 px-8 rounded-full text-base font-medium leading-[140%] flex items-center justify-center gap-2",
              isConnected
                ? "border-dashed border-2"
                : "bg-black hover:bg-black/90 text-white shadow-lg hover:shadow-xl transition-all duration-200",
            )}
            data-testid="tiktok-connect-button"
          >
            {isConnecting ? (
              <>
                <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                Connecting...
              </>
            ) : isConnected ? (
              <>
                <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                Connect Another Account
              </>
            ) : (
              <>
                Connect with TikTok
                <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </>
            )}
          </Button>
        </div>

        <div className="flex items-center gap-2 text-[10px] sm:text-xs text-muted-foreground">
          <Shield className="w-3 h-3" />
          <span>Your data is secure and will never be shared</span>
        </div>
      </div>

      {/* Brand Picker Dialog */}
      <Dialog open={showBrandPicker} onOpenChange={setShowBrandPicker}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isConnected ? "Link to a Brand" : "Connect TikTok to a Brand"}</DialogTitle>
            <DialogDescription>
              {isConnected
                ? "Choose which brand to link this TikTok account to, or skip to connect without linking."
                : "Your TikTok account is connected! Choose a brand to link it to, or skip to connect without linking."}
            </DialogDescription>
          </DialogHeader>

          {isLoadingBrands ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="flex flex-col gap-2 mt-2">
              {(brands ?? []).map((brand) => (
                <button
                  key={brand.brandId}
                  type="button"
                  onClick={() => handleSelectBrand(brand)}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-left hover:bg-accent transition-colors border border-transparent cursor-pointer hover:border-border"
                  data-testid="brand-picker-option"
                >
                  {brand.logoUrl ? (
                    <Image
                      src={brand.logoUrl}
                      alt={brand.name}
                      width={36}
                      height={36}
                      className="w-9 h-9 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary shrink-0">
                      {brand.name?.charAt(0)?.toUpperCase() ?? "B"}
                    </div>
                  )}
                  <span className="font-medium text-sm">{brand.name}</span>
                </button>
              ))}
              {!isConnected && (
                <button
                  type="button"
                  onClick={handleSkipBrandLinking}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-left hover:bg-accent transition-colors border border-dashed border-border text-muted-foreground text-sm mt-1 cursor-pointer"
                  data-testid="brand-picker-skip"
                >
                  Connect without linking to a brand
                </button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Disconnect from Brand Confirmation Dialog */}
      <AlertDialog open={showDisconnectDialog} onOpenChange={setShowDisconnectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect from Brand?</AlertDialogTitle>
            <AlertDialogDescription>
              This will unlink <strong>@{connectionStatus?.platformUserName || connectionStatus?.displayName}</strong>{" "}
              from <strong>{linkedBrandInfo?.brand?.name ?? "this brand"}</strong>. The account will remain connected
              and can be linked to a brand again anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDisconnect}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {disconnectTikTokToBrand.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Disconnecting...
                </>
              ) : (
                "Disconnect from Brand"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <PageConnectedDialog
        open={connectedDialog.open}
        onOpenChange={(open) => setConnectedDialog((prev) => ({ ...prev, open }))}
        brandId={connectedDialog.brandId}
        userPageTokenId={connectedDialog.userPageTokenId}
        platform="tiktok"
        pageName={connectedDialog.pageName}
        profilePictureUrl={connectedDialog.profilePictureUrl}
      />

      {/* Remove Account Confirmation Dialog */}
      <AlertDialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove TikTok Account?</AlertDialogTitle>
            <AlertDialogDescription>
              This will completely remove{" "}
              <strong>@{connectionStatus?.platformUserName || connectionStatus?.displayName}</strong> from your account.
              All associated data and brand links will be lost. You can connect it again later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveAccount}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {disconnectTikTokToAccount.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Removing...
                </>
              ) : (
                "Remove Account"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
