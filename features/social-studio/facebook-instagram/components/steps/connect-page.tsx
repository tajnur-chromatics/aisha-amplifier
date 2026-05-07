"use client";

import { useState } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import NextIcon from "@/assets/icons/next-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { useConnectPage } from "@/features/social-connections/facebook/hooks/use-connect-page";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { useFacebookPages } from "@/features/social-connections/facebook/hooks/use-facebook-pages";
import { useToggleConnectedPage } from "@/features/social-connections/facebook/hooks/use-social-media-toggle";
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Unlink,
  Plus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface ConnectPageProps {
  onNext?: () => void;
}

export default function ConnectPage({ onNext }: ConnectPageProps) {
  const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);

  const connectedPages = useConnectedPages();
  const facebookPages = useFacebookPages();
  const connectPage = useConnectPage();
  const toggleConnectedPage = useToggleConnectedPage();
  const router = useRouter();

  const hasConnectedPages =
    connectedPages.data && connectedPages.data.length > 0;

  const connectedPageIds = connectedPages.data
    ? connectedPages.data.map((cp) => cp.pageId)
    : [];
  const availablePages = facebookPages.data
    ? facebookPages.data.filter((page) => !connectedPageIds.includes(page.id))
    : [];

  const isLoading = facebookPages.isLoading || connectedPages.isLoading;

  const handleConnectPage = (pageId: string, userSocialTokenId: number) => {
    connectPage.mutate({ pageId, userSocialTokenId });
  };

  const handleDisconnectClick = (pageId: string) => {
    setSelectedPageId(pageId);
    setShowDisconnectDialog(true);
  };

  const handleDisconnect = async () => {
    if (!selectedPageId) return;
    try {
      await toggleConnectedPage.mutateAsync(selectedPageId);
      toast.success("Page Disconnected Successfully", {
        description: "Your Facebook page has been disconnected.",
      });
      setShowDisconnectDialog(false);
      setSelectedPageId(null);
    } catch (error) {
      console.error("Disconnection Error:", error);
      toast.error("Disconnection Failed", {
        description: "Failed to disconnect your page. Please try again.",
      });
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="w-full overflow-hidden border-0 shadow-xl rounded-lg md:rounded-[1.5rem] p-4 sm:p-6 md:p-[2.25rem] bg-white/35 dark:bg-white/10">
        <div className="flex flex-col items-center justify-center gap-6 py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading pages...</p>
        </div>
      </div>
    );
  }

  // No pages available
  if (!facebookPages.data || facebookPages.data.length === 0) {
    return (
      <div className="w-full overflow-hidden border-0 shadow-xl rounded-lg md:rounded-[1.5rem] p-4 sm:p-6 md:p-[2.25rem] bg-white/35 dark:bg-white/10">
        <div className="flex flex-col items-center justify-center gap-6 sm:gap-8 py-8">
          <div className="p-3 sm:p-4 rounded-full bg-amber-100 dark:bg-amber-900/20">
            <AlertCircle className="h-8 w-8 sm:h-10 sm:w-10 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-center space-y-3 sm:space-y-4 max-w-xl mx-auto">
            <h2 className="text-2xl font-medium leading-none text-center capitalize">
              No Pages Found
            </h2>
            <p className="text-sm font-normal leading-[140%] text-center capitalize text-muted-foreground">
              Please connect a Facebook account first to view and manage your
              pages.
            </p>
          </div>
          <Button
            onClick={() =>
              router.push("/social-studio/facebook-instagram/onboarding?step=1")
            }
            className="h-[3.25rem] py-[0.9375rem] px-8 rounded-full text-base font-medium leading-[140%] bg-[#1877F2] hover:bg-[#1877F2]/90 text-white"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go to Connect Account
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden border-0 shadow-xl rounded-lg md:rounded-[1.5rem] p-4 sm:p-6 md:p-[2.25rem] bg-white/35 dark:bg-white/10">
      <div className="flex flex-col gap-6 sm:gap-8 md:gap-[3rem]">
        {/* Header Section */}
        <div>
          <div className="flex justify-center mb-4 sm:mb-6 md:mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/10 blur-2xl rounded-full" />
              <div className="relative flex items-center gap-[-8px]">
                <div className="bg-white/40 dark:bg-black/20 p-2 sm:p-3 md:p-4 !rounded-full shadow-lg border border-gray-100 dark:border-gray-700">
                  <FacebookLogo className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14" />
                </div>
                <div className="bg-white/40 dark:bg-black/20 p-2 sm:p-3 md:p-4 !rounded-full shadow-lg border border-gray-100 dark:border-gray-700 -ml-2 sm:-ml-3 md:-ml-4">
                  <InstagramLogo className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14" />
                </div>
              </div>
            </div>
          </div>

          <div className="text-center space-y-3 sm:space-y-4 max-w-xl mx-auto">
            <h2 className="text-2xl font-medium leading-none text-center capitalize">
              Select Your Facebook Pages
            </h2>
            <p className="text-sm font-normal leading-[140%] text-center capitalize text-muted-foreground">
              Choose which Facebook pages you want to manage with AI-powered
              tools
            </p>
          </div>
        </div>

        {/* Connected Pages */}
        {connectedPages.data && connectedPages.data.length > 0 && (
          <div>
            <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Connected Pages
            </h5>
            <div className="space-y-2">
              {connectedPages.data.map((connectedPage) => (
                <div
                  key={connectedPage.pageId}
                  className="flex items-center justify-between p-3 bg-green-50/50 dark:bg-green-950/20 rounded-lg border border-green-200/50 dark:border-green-800/30"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center justify-center w-8 h-8 bg-green-500 rounded-full text-white text-sm font-bold flex-shrink-0">
                      {connectedPage.pageName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">
                        {connectedPage.pageName}
                      </p>
                      {connectedPage.instagramUsername && (
                        <Badge variant="secondary" className="mt-1 text-xs">
                          <InstagramLogo className="h-3 w-3 mr-1" />@
                          {connectedPage.instagramUsername}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button
                    onClick={() => handleDisconnectClick(connectedPage.pageId)}
                    disabled={toggleConnectedPage.isPending}
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    {toggleConnectedPage.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Unlink className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Available Pages */}
        {availablePages.length > 0 && (
          <div>
            <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Available Pages
            </h5>
            <div className="space-y-2">
              {availablePages.map((page) => (
                <div
                  key={page.id}
                  className="flex items-center justify-between p-3 bg-white/50 dark:bg-white/5 rounded-lg border border-gray-200/50 dark:border-gray-700/30"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center justify-center w-8 h-8 bg-[#1877F2] rounded-full text-white text-sm font-bold flex-shrink-0">
                      {page.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{page.name}</p>
                      {page.instagram_business_account && (
                        <Badge variant="secondary" className="mt-1 text-xs">
                          <InstagramLogo className="h-3 w-3 mr-1" />@
                          {page.instagram_business_account.username}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button
                    onClick={() => handleConnectPage(page.id, page.userSocialTokenId)}
                    disabled={connectPage.isPending}
                    size="sm"
                    className="bg-[#1877F2] hover:bg-[#1877F2]/90 text-white"
                  >
                    {connectPage.isPending &&
                    connectPage.variables?.pageId === page.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Connect"
                    )}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add Account Button */}
        <div className="flex justify-center">
          <Button
            onClick={() =>
              router.push("/social-studio/facebook-instagram/onboarding?step=1")
            }
            variant="outline"
            className="h-[3.25rem] py-[0.9375rem] px-8 rounded-full text-base font-medium leading-[140%] border-dashed border-2"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Another Account
          </Button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="pt-6">
        <div className="flex flex-col gap-4 items-center">
          <p className="text-[10px] sm:text-xs text-muted-foreground text-center">
            {hasConnectedPages
              ? "You've connected at least one page. You can connect more or proceed to the next step."
              : "Select at least one page to continue."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full justify-between">
            <Button
              onClick={() =>
                router.push(
                  "/social-studio/facebook-instagram/onboarding?step=1"
                )
              }
              variant="ghost"
              className="w-full sm:w-[7.3125rem] h-[3.25rem] !px-5 rounded-full text-base font-medium leading-[140%] bg-secondary text-primary flex items-center justify-between gap-[10px]"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            {hasConnectedPages && onNext && (
              <Button
                onClick={onNext}
                className="w-full sm:w-[19.125rem] h-[3.25rem] py-4 !px-5 rounded-full text-base font-medium leading-[140%] flex items-center justify-between shadow-lg hover:shadow-xl transition-all duration-200"
              >
                Continue
                <NextIcon />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Disconnect Confirmation Dialog */}
      <AlertDialog
        open={showDisconnectDialog}
        onOpenChange={setShowDisconnectDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect Facebook Page?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to disconnect this Facebook page? This will
              remove access to the page and any linked Instagram account. You
              can reconnect anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDisconnect}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {toggleConnectedPage.isPending ? (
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
