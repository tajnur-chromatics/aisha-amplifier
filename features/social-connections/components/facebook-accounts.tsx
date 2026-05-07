"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Plus, RefreshCw, Shield, Unlink } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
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
import { Button } from "@/components/ui/button";
import { useBrandContext } from "@/context/brand-context";
import { getConnectedPages as getBrandConnectedPages } from "@/features/brand/services/brand.service";
import { PageConnectedDialog } from "@/features/social-connections/components/page-connected-dialog";
import { FacebookPagesModal } from "@/features/social-connections/facebook/components/facebook-pages-modal";
import { FacebookPrerequisitesModal } from "@/features/social-connections/facebook/components/facebook-prerequisites-modal";
import { useConnectionStatus } from "@/features/social-connections/facebook/hooks/use-connection-status";
import { useFacebookAuth } from "@/features/social-connections/facebook/hooks/use-facebook-auth";
import { useFacebookPrerequisitesModal } from "@/features/social-connections/facebook/hooks/use-facebook-prerequisites-modal";
import { useToggleConnectedSocial } from "@/features/social-connections/facebook/hooks/use-social-media-toggle";
import { useUserSocialTokens } from "@/features/social-connections/facebook/hooks/use-user-social-tokens";
import { UserSocialToken } from "@/features/social-connections/facebook/types";
import { cn } from "@/lib/utils";
import { FacebookAccountsSkeleton } from "./skeletons/facebook-accounts-skeleton";

interface FacebookAccountsProps {
  onBack: () => void;
}

export default function FacebookAccounts({ onBack }: FacebookAccountsProps) {
  const queryClient = useQueryClient();
  const { selectedBrand } = useBrandContext();
  const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<UserSocialToken | null>(null);
  const [disconnectingAccountId, setDisconnectingAccountId] = useState<number | null>(null);
  const [showPagesModal, setShowPagesModal] = useState(false);
  const [connectedDialog, setConnectedDialog] = useState<{
    open: boolean;
    brandId: number | null;
    userPageTokenId: number | null;
    pageName: string | null;
    profilePictureUrl: string | null;
  }>({ open: false, brandId: null, userPageTokenId: null, pageName: null, profilePictureUrl: null });

  const { isLoading: isLoadingStatus } = useConnectionStatus();
  const { data: socialTokensData, isLoading: isLoadingTokens } = useUserSocialTokens();
  const facebookAuth = useFacebookAuth({
    onAuthSuccess: () => {
      setShowPagesModal(true);
    },
  });
  const toggleConnectedSocial = useToggleConnectedSocial();
  const prerequisitesModal = useFacebookPrerequisitesModal();

  const accounts = (socialTokensData ?? []).filter((t) => t.loginMethod === "facebook" || t.loginMethod === "meta");
  const hasAccounts = accounts.length > 0;
  const isConnecting = facebookAuth.isPending;
  const isLoading = isLoadingStatus || isLoadingTokens;

  const handlePageConnected = async (params: { brandId: number; pageId: string; pageName: string }) => {
    try {
      const fresh = await queryClient.fetchQuery({
        queryKey: ["brand", params.brandId, "connected-pages"],
        queryFn: () => getBrandConnectedPages(params.brandId),
        staleTime: 0,
      });
      const entry = fresh
        ?.flatMap((token) => token.connectedPages.map((page) => ({ page, loginMethod: token.loginMethod })))
        .find(({ page }) => page.pageId === params.pageId);
      setConnectedDialog({
        open: true,
        brandId: params.brandId,
        userPageTokenId: entry?.page.userPageTokenId ?? null,
        pageName: params.pageName,
        profilePictureUrl: `https://graph.facebook.com/v19.0/${params.pageId}/picture?type=large`,
      });
    } catch {
      setConnectedDialog({
        open: true,
        brandId: params.brandId,
        userPageTokenId: null,
        pageName: params.pageName,
        profilePictureUrl: `https://graph.facebook.com/v19.0/${params.pageId}/picture?type=large`,
      });
    }
  };

  const handleConnect = () => {
    prerequisitesModal.openModal();
  };

  const handleProceedWithAuth = () => {
    prerequisitesModal.closeModal();
    facebookAuth.mutate();
  };

  const handleDisconnectClick = (account: UserSocialToken) => {
    setSelectedAccount(account);
    setShowDisconnectDialog(true);
  };

  const handleDisconnect = async () => {
    if (!selectedAccount) return;

    setDisconnectingAccountId(selectedAccount.userSocialTokenId);
    try {
      await toggleConnectedSocial.mutateAsync(selectedAccount.userSocialTokenId);
      toast.success("Disconnected Successfully", {
        description: `${selectedAccount.platformUserName} has been disconnected.`,
      });
      setShowDisconnectDialog(false);
      setSelectedAccount(null);
    } catch (error) {
      console.error("Disconnection Error:", error);
      toast.error("Disconnection Failed", {
        description: "Failed to disconnect the account. Please try again.",
      });
    } finally {
      setDisconnectingAccountId(null);
    }
  };

  const handleReconnect = () => {
    handleConnect();
  };

  if (isLoading) {
    return <FacebookAccountsSkeleton />;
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
            <div className="absolute inset-0 bg-blue-500/10 blur-2xl rounded-full" />
            <div className="relative flex items-center">
              <div className="bg-white/40 dark:bg-black/20 p-2 sm:p-3 md:p-4 rounded-full! shadow-lg border border-gray-100 dark:border-gray-700">
                <FacebookLogo className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14" />
              </div>
              <div className="bg-white/40 dark:bg-black/20 p-2 sm:p-3 md:p-4 rounded-full! shadow-lg border border-gray-100 dark:border-gray-700 -ml-2 sm:-ml-3 md:-ml-4">
                <InstagramLogo className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14" />
              </div>
            </div>
          </div>
        </div>

        <div className="text-center space-y-3 sm:space-y-4 max-w-xl mx-auto">
          {hasAccounts ? (
            <>
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
                <h2 className="text-2xl font-medium leading-none text-center capitalize">
                  {accounts.length === 1 ? "Account Connected" : `${accounts.length} Accounts Connected`}
                </h2>
              </div>
              <p className="text-sm font-normal leading-[140%] text-center text-muted-foreground">
                You may refresh your connection below or add more accounts.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-medium leading-none text-center capitalize">Connect Your Social Accounts</h2>
              <p className="text-sm font-normal leading-[140%] text-center text-muted-foreground">
                Link your Facebook and Instagram accounts to unlock AI-powered content creation and comprehensive social
                media management.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Connected Accounts List */}
      {hasAccounts && (
        <div className="space-y-3">
          <h3 className="text-xs sm:text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Connected Accounts
          </h3>
          <div className="space-y-3">
            {accounts.map((account) => (
              <div key={account.userSocialTokenId} className="bg-white/40 dark:bg-white/5 rounded-[20px] p-4">
                <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="w-10 h-10 sm:w-12 sm:h-12 shrink-0">
                      <AvatarImage
                        src={
                          account.platformProfilePicUrl ??
                          `https://graph.facebook.com/v19.0/${account.platformUserId}/picture?type=large`
                        }
                        alt={account.platformUserName}
                      />
                      <AvatarFallback className="bg-[#1877F2] text-white">
                        {account.platformUserName?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h4 className="font-medium text-base sm:text-lg truncate">{account.platformUserName}</h4>
                      <p className="text-xs sm:text-sm text-muted-foreground truncate">
                        Meta ID: {account.platformUserId}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                    <Button
                      onClick={() => handleReconnect()}
                      disabled={isConnecting}
                      variant="outline"
                      className="h-10 px-4 rounded-full text-sm font-medium text-[#1877F2] border-[#1877F2]/30 hover:bg-[#1877F2]/10"
                    >
                      {isConnecting ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <RefreshCw className="h-4 w-4 mr-2" />
                      )}
                      Reconnect
                    </Button>
                    <Button
                      onClick={() => handleDisconnectClick(account)}
                      disabled={disconnectingAccountId === account.userSocialTokenId}
                      variant="outline"
                      className="h-10 px-4 rounded-full text-sm font-medium text-destructive border-destructive/30 hover:bg-destructive/10"
                    >
                      {disconnectingAccountId === account.userSocialTokenId ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Unlink className="h-4 w-4 mr-2" />
                      )}
                      Disconnect
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Section */}
      <div className="flex flex-col items-center gap-4 sm:gap-6">
        <div className="flex flex-col gap-3 w-full max-w-lg">
          <Button
            onClick={handleConnect}
            disabled={isConnecting}
            variant={hasAccounts ? "outline" : "default"}
            className={cn(
              "w-full h-13 py-3.75 px-8 rounded-full text-base font-medium leading-[140%] flex items-center justify-center gap-2",
              hasAccounts
                ? "border-dashed border-2"
                : "bg-[#1877F2] hover:bg-[#1877F2]/90 text-white shadow-lg hover:shadow-xl transition-all duration-200",
            )}
          >
            {isConnecting ? (
              <>
                <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                Connecting...
              </>
            ) : hasAccounts ? (
              <>
                <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                Add Another Account
              </>
            ) : (
              <>
                Connect with Facebook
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

      {/* Prerequisites Modal */}
      <FacebookPrerequisitesModal
        isOpen={prerequisitesModal.isModalOpen}
        onClose={prerequisitesModal.closeModal}
        onProceed={handleProceedWithAuth}
      />

      {/* Disconnect Confirmation Dialog */}
      <AlertDialog open={showDisconnectDialog} onOpenChange={setShowDisconnectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect Facebook Account?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to disconnect <strong>{selectedAccount?.platformUserName}</strong>? This will remove
              access to all Facebook and Instagram pages under this account. You can reconnect anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDisconnect}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {disconnectingAccountId ? (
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
      {/* Facebook Pages Modal */}
      <FacebookPagesModal
        isOpen={showPagesModal}
        onClose={() => setShowPagesModal(false)}
        brandId={selectedBrand?.brandId}
        onPageConnected={handlePageConnected}
      />

      {/* Page Connected Dialog */}
      <PageConnectedDialog
        open={connectedDialog.open}
        onOpenChange={(open) => setConnectedDialog((prev) => ({ ...prev, open }))}
        brandId={connectedDialog.brandId}
        userPageTokenId={connectedDialog.userPageTokenId}
        platform="facebook"
        pageName={connectedDialog.pageName}
        profilePictureUrl={connectedDialog.profilePictureUrl}
      />
    </div>
  );
}
