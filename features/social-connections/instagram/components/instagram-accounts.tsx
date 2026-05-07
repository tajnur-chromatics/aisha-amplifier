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
import { toast } from "sonner";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useBrandContext } from "@/context/brand-context";
import { useBrands } from "@/features/brand/hooks/use-brands";
import { getConnectedPages as getBrandConnectedPages } from "@/features/brand/services/brand.service";
import type { Brand } from "@/features/brand/types";
import { PageConnectedDialog } from "@/features/social-connections/components/page-connected-dialog";
import { InstagramAccountsSkeleton } from "@/features/social-connections/components/skeletons/instagram-accounts-skeleton";
import { useToggleConnectedSocial } from "@/features/social-connections/facebook/hooks/use-social-media-toggle";
import { useDisconnectInstagram } from "../hooks/use-disconnect-instagram";
import { useAllInstagramAccounts } from "../hooks/use-instagram-accounts";
import { useInstagramAuth } from "../hooks/use-instagram-auth";
import { useInstagramPrerequisitesModal } from "../hooks/use-instagram-prerequisites-modal";
import { connectInstagramToBrand, getAllInstagramAccounts } from "../services/instagram-accounts.service";
import type { InstagramDirectAccount } from "../types";
import { InstagramPrerequisitesModal } from "./instagram-prerequisites-modal";

interface InstagramAccountsProps {
  onBack: () => void;
}

export default function InstagramAccounts({ onBack }: InstagramAccountsProps) {
  const queryClient = useQueryClient();
  const { selectedBrand } = useBrandContext();
  const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const [showBrandPicker, setShowBrandPicker] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<InstagramDirectAccount | null>(null);
  const [connectingTokenId, setConnectingTokenId] = useState<number | null>(null);
  const [removingTokenId, setRemovingTokenId] = useState<number | null>(null);
  const [connectedDialog, setConnectedDialog] = useState<{
    open: boolean;
    brandId: number | null;
    userPageTokenId: number | null;
    pageName: string | null;
    profilePictureUrl: string | null;
  }>({ open: false, brandId: null, userPageTokenId: null, pageName: null, profilePictureUrl: null });
  // Used when the brand picker is opened to connect an unlinked account
  const connectingAccountRef = useRef<InstagramDirectAccount | null>(null);
  const pendingBrandRef = useRef<Brand | null>(null);
  const priorTokenIdsRef = useRef<Set<number>>(new Set());

  const { data: accountsData, isLoading: isLoadingAccounts } = useAllInstagramAccounts();
  const { data: brands, isLoading: isLoadingBrands } = useBrands({
    PageSize: 100,
  });
  const disconnectInstagram = useDisconnectInstagram();
  const toggleConnectedSocial = useToggleConnectedSocial();
  const instagramPrerequisitesModal = useInstagramPrerequisitesModal();

  const resolveAndOpenDialog = async (
    brandId: number,
    userSocialTokenId: number,
    usernameFallback: string,
    profilePictureUrl?: string | null,
  ) => {
    let userPageTokenId: number | null = null;
    try {
      // Instagram Direct accounts are not in /SocialMedia/GetConnectedPages.
      // Use /Brand/{id}/connected-pages which returns all platforms.
      const tokens = await queryClient.fetchQuery({
        queryKey: ["brand", brandId, "connected-pages"],
        queryFn: () => getBrandConnectedPages(brandId),
        staleTime: 0,
      });
      const allPages = tokens.flatMap((t) => t.connectedPages);
      userPageTokenId = allPages.find((p) => p.userSocialTokenId === userSocialTokenId)?.userPageTokenId ?? null;
    } catch {
      // proceed without userPageTokenId
    }
    setConnectedDialog({
      open: true,
      brandId,
      userPageTokenId,
      pageName: `@${usernameFallback}`,
      profilePictureUrl: profilePictureUrl ?? null,
    });
  };

  const instagramAuth = useInstagramAuth({
    onAuthSuccess: async () => {
      const brand = pendingBrandRef.current;

      const fresh = await queryClient.fetchQuery({
        queryKey: ["instagram-all-accounts"],
        queryFn: getAllInstagramAccounts,
      });

      if (brand) {
        const newAccount = fresh.find((a) => !priorTokenIdsRef.current.has(a.userSocialTokenId));
        if (newAccount) {
          try {
            await connectInstagramToBrand({
              userSocialTokenId: newAccount.userSocialTokenId,
              brandId: brand.brandId,
            });
            toast.success(`Linked to ${brand.name}`);
            queryClient.invalidateQueries({
              queryKey: ["brand", brand.brandId, "connected-pages"],
            });
            await resolveAndOpenDialog(
              brand.brandId,
              newAccount.userSocialTokenId,
              newAccount.platformUserName,
              newAccount.platformProfilePicUrl,
            );
          } catch {
            toast.error(`Connected but failed to link to ${brand.name}. Go to brand settings to link manually.`);
          }
        }
      }

      queryClient.invalidateQueries({ queryKey: ["instagram-all-accounts"] });
      queryClient.invalidateQueries({
        queryKey: ["instagram-accounts-by-brand"],
      });
      pendingBrandRef.current = null;
    },
  });

  const accounts = useMemo(() => {
    const all = accountsData ?? [];
    if (!selectedBrand) return all;
    return all.filter((a) => a.brandId === selectedBrand.brandId || a.brandId === null);
  }, [accountsData, selectedBrand]);
  const hasAccounts = accounts.length > 0;
  const isConnecting = instagramAuth.isPending;

  const brandMap = useMemo(() => new Map((brands ?? []).map((b) => [b.brandId, b])), [brands]);

  const groupedAccounts = useMemo(() => {
    const groups = new Map<number | null, typeof accounts>();
    accounts.forEach((account) => {
      const key = account.brandId;
      const existing = groups.get(key);
      if (existing) {
        existing.push(account);
      } else {
        groups.set(key, [account]);
      }
    });
    return Array.from(groups.entries()).sort(([a], [b]) => {
      if (a === null) return 1;
      if (b === null) return -1;
      return a - b;
    });
  }, [accounts]);

  const handleOpenBrandPicker = () => {
    connectingAccountRef.current = null;
    pendingBrandRef.current = selectedBrand ?? null;
    priorTokenIdsRef.current = new Set(accounts.map((a) => a.userSocialTokenId));
    instagramAuth.mutate();
  };

  // Handle opening prerequisites modal before connecting
  const handleConnectClick = () => {
    instagramPrerequisitesModal.openModal();
  };

  // Handle proceeding after prerequisites are confirmed
  const handleProceedAfterPrerequisites = () => {
    instagramPrerequisitesModal.closeModal();
    handleOpenBrandPicker();
  };

  const handleConnectExisting = (account: InstagramDirectAccount) => {
    setSelectedAccount(account);
    setShowBrandPicker(true);
  };

  const handleSelectBrand = async (brand: Brand) => {
    if (!selectedAccount) return;
    setShowBrandPicker(false);
    setConnectingTokenId(selectedAccount.userSocialTokenId);
    try {
      await connectInstagramToBrand({
        userSocialTokenId: selectedAccount.userSocialTokenId,
        brandId: brand.brandId,
      });
      toast.success(`Linked to ${brand.name}`);
      queryClient.invalidateQueries({ queryKey: ["instagram-all-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["instagram-accounts-by-brand"] });
      queryClient.invalidateQueries({ queryKey: ["brand", brand.brandId, "connected-pages"] });
      await resolveAndOpenDialog(
        brand.brandId,
        selectedAccount.userSocialTokenId,
        selectedAccount.platformUserName,
        selectedAccount.platformProfilePicUrl,
      );
    } catch {
      toast.error(`Failed to link to ${brand.name}`);
    } finally {
      setConnectingTokenId(null);
      setSelectedAccount(null);
    }
  };

  const handleDisconnectClick = (account: InstagramDirectAccount) => {
    setSelectedAccount(account);
    setShowDisconnectDialog(true);
  };

  const handleDisconnect = async () => {
    if (!selectedAccount?.brandId) return;
    try {
      await disconnectInstagram.mutateAsync({
        userSocialTokenId: selectedAccount.userSocialTokenId,
        brandId: selectedAccount.brandId,
      });
      toast.success("Instagram account disconnected from brand");
      setShowDisconnectDialog(false);
      setSelectedAccount(null);
    } catch {
      toast.error("Failed to disconnect. Please try again.");
    }
  };

  const handleRemoveClick = (account: InstagramDirectAccount) => {
    setSelectedAccount(account);
    setShowRemoveDialog(true);
  };

  const handleRemoveAccount = async () => {
    if (!selectedAccount) return;
    setRemovingTokenId(selectedAccount.userSocialTokenId);
    try {
      await toggleConnectedSocial.mutateAsync(selectedAccount.userSocialTokenId);
      queryClient.invalidateQueries({ queryKey: ["instagram-all-accounts"] });
      queryClient.invalidateQueries({
        queryKey: ["instagram-direct-accounts"],
      });
      queryClient.invalidateQueries({
        queryKey: ["instagram-accounts-by-brand"],
      });
      toast.success(`@${selectedAccount.platformUserName} has been removed`);
      setShowRemoveDialog(false);
      setSelectedAccount(null);
    } catch {
      toast.error("Failed to remove account. Please try again.");
    } finally {
      setRemovingTokenId(null);
    }
  };

  if (isLoadingAccounts) {
    return <InstagramAccountsSkeleton />;
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer w-fit"
        data-testid="instagram-back-button"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to platforms
      </button>

      {/* Header */}
      <div>
        <div className="flex justify-center mb-4 sm:mb-6 md:mb-8">
          <div className="relative">
            <div className="absolute inset-0 bg-purple-500/10 blur-2xl rounded-full" />
            <div className="relative">
              <div className="bg-white/40 dark:bg-black/20 p-2 sm:p-3 md:p-4 rounded-full! shadow-lg border border-gray-100 dark:border-gray-700">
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
              <p className="text-sm font-normal leading-[140%] text-center capitalize text-muted-foreground">
                Your Instagram accounts are connected directly. You may add more accounts below.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-medium leading-none text-center capitalize">
                Connect Your Instagram Account
              </h2>
              <p className="text-sm font-normal leading-[140%] text-center text-muted-foreground">
                Link your Instagram account directly to unlock AI-powered content creation and social media management -
                no Facebook page required.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Accounts grouped by brand */}
      {hasAccounts && (
        <div className="space-y-4">
          {groupedAccounts.map(([brandId, brandAccounts]) => {
            const brand = brandId !== null ? brandMap.get(brandId) : null;
            const groupLabel =
              brandId !== null
                ? selectedBrand
                  ? "Connected to this brand"
                  : (brand?.name ?? "Unknown brand")
                : selectedBrand
                  ? "Available to connect"
                  : "Not connected to a brand";

            return (
              <div key={brandId ?? "unconnected"} className="space-y-3">
                <h3 className="text-xs sm:text-sm font-semibold text-muted-foreground tracking-wide">{groupLabel}</h3>
                <div className="space-y-3">
                  {brandAccounts.map((account) => (
                    <div
                      key={account.userSocialTokenId}
                      className="rounded-2xl border border-border/40 bg-card/60 backdrop-blur-sm overflow-hidden"
                      data-testid="instagram-account-card"
                    >
                      {/* Account info */}
                      <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar className="w-10 h-10 sm:w-12 sm:h-12 shrink-0">
                            <AvatarImage src={account.platformProfilePicUrl ?? undefined} />
                            <AvatarFallback className="bg-linear-to-br from-purple-500 to-pink-500 text-white text-sm sm:text-base font-semibold">
                              {account.platformUserName?.charAt(0)?.toUpperCase() ?? "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <h4 className="font-semibold text-sm sm:text-base truncate">
                              @{account.platformUserName || "unknown"}
                            </h4>
                          </div>
                        </div>
                        {brandId !== null ? (
                          <Badge
                            variant="outline"
                            className="rounded-full px-2.5 py-1 text-green-500 border-green-500/30"
                          >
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
                          onClick={() => instagramAuth.mutate()}
                          disabled={isConnecting}
                          variant="ghost"
                          size="sm"
                          className="h-8 px-3 rounded-lg text-xs font-medium text-[#1877F2] hover:bg-[#1877F2]/10"
                          data-testid="reconnect-ig-button"
                        >
                          {isConnecting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                          ) : (
                            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                          )}
                          Reconnect
                        </Button>

                        <div className="h-4 w-px bg-border/60" />

                        {brandId !== null ? (
                          <Button
                            onClick={() => handleDisconnectClick(account)}
                            disabled={
                              disconnectInstagram.isPending &&
                              selectedAccount?.userSocialTokenId === account.userSocialTokenId
                            }
                            variant="ghost"
                            size="sm"
                            className="h-8 px-3 rounded-lg text-xs font-medium text-orange-500 hover:text-foreground"
                            data-testid="disconnect-ig-button"
                          >
                            {disconnectInstagram.isPending &&
                            selectedAccount?.userSocialTokenId === account.userSocialTokenId ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                            ) : (
                              <Link2Off className="h-3.5 w-3.5 mr-1.5" />
                            )}
                            Unlink from Brand
                          </Button>
                        ) : (
                          <Button
                            onClick={() => handleConnectExisting(account)}
                            disabled={connectingTokenId === account.userSocialTokenId}
                            variant="ghost"
                            size="sm"
                            className="h-8 px-3 rounded-lg text-xs font-medium text-green-500 hover:bg-purple-500/10"
                            data-testid="connect-ig-to-brand-button"
                          >
                            {connectingTokenId === account.userSocialTokenId ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                            ) : (
                              <Link className="h-3.5 w-3.5 mr-1.5" />
                            )}
                            Link to Brand
                          </Button>
                        )}

                        <div className="h-4 w-px bg-border/60" />

                        <Button
                          onClick={() => handleRemoveClick(account)}
                          disabled={removingTokenId === account.userSocialTokenId}
                          variant="ghost"
                          size="sm"
                          className="h-8 px-3 rounded-lg text-xs font-medium text-destructive hover:bg-destructive/10"
                          data-testid="remove-ig-account-button"
                        >
                          {removingTokenId === account.userSocialTokenId ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                          )}
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Account Button */}
      <div className="flex flex-col items-center gap-4 sm:gap-6">
        <div className="flex flex-col gap-3 w-full max-w-lg">
          <Button
            onClick={handleConnectClick}
            disabled={isConnecting}
            variant={hasAccounts ? "outline" : "default"}
            className={
              hasAccounts
                ? "w-full h-13 py-3.75 px-8 rounded-full text-base font-medium leading-[140%] border-dashed border-2 flex items-center justify-center gap-2"
                : "w-full h-13 py-3.75 px-8 rounded-full text-base font-medium leading-[140%] bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
            }
            data-testid="instagram-connect-button"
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
                Connect with Instagram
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

      {/* Disconnect from Brand Confirmation Dialog */}
      <AlertDialog open={showDisconnectDialog} onOpenChange={setShowDisconnectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect from Brand?</AlertDialogTitle>
            <AlertDialogDescription>
              This will unlink <strong>@{selectedAccount?.platformUserName}</strong> from{" "}
              <strong>
                {selectedAccount?.brandId
                  ? (brandMap.get(selectedAccount.brandId)?.name ?? "this brand")
                  : "this brand"}
              </strong>
              . The account will remain connected and can be linked to a brand again anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDisconnect}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {disconnectInstagram.isPending ? (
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

      {/* Remove Account Confirmation Dialog */}
      <AlertDialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Instagram Account?</AlertDialogTitle>
            <AlertDialogDescription>
              This will completely remove <strong>@{selectedAccount?.platformUserName}</strong> from your account. All
              associated data and brand links will be lost. You can connect it again later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveAccount}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {toggleConnectedSocial.isPending ? (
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

      {/* Instagram Prerequisites Modal */}
      <InstagramPrerequisitesModal
        isOpen={instagramPrerequisitesModal.isModalOpen}
        onClose={instagramPrerequisitesModal.closeModal}
        onProceed={handleProceedAfterPrerequisites}
      />

      {/* Brand Picker Dialog */}
      <Dialog open={showBrandPicker} onOpenChange={setShowBrandPicker}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Link to a Brand</DialogTitle>
            <DialogDescription>Choose which brand to link this Instagram account to.</DialogDescription>
          </DialogHeader>
          {isLoadingBrands ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="flex flex-col gap-2 mt-2 max-h-[60vh] overflow-y-auto">
              {(brands ?? []).map((brand) => (
                <button
                  key={brand.brandId}
                  type="button"
                  onClick={() => handleSelectBrand(brand)}
                  disabled={connectingTokenId !== null}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-left hover:bg-accent transition-colors border border-transparent cursor-pointer hover:border-border disabled:opacity-50 disabled:cursor-not-allowed"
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
                  <span className="font-medium text-sm flex-1 truncate">{brand.name}</span>
                  {connectingTokenId !== null && <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />}
                </button>
              ))}
              {(brands ?? []).length === 0 && (
                <div className="text-center py-6 text-muted-foreground text-sm">
                  No brands available. Create a brand first to link this account.
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <PageConnectedDialog
        open={connectedDialog.open}
        onOpenChange={(open) => setConnectedDialog((prev) => ({ ...prev, open }))}
        brandId={connectedDialog.brandId}
        userPageTokenId={connectedDialog.userPageTokenId}
        platform="instagram"
        pageName={connectedDialog.pageName}
        profilePictureUrl={connectedDialog.profilePictureUrl}
      />
    </div>
  );
}
