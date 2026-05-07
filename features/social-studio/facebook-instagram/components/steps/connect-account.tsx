"use client";

import { ArrowRight, CheckCircle2, Loader2, Plus, RefreshCw, Shield, Unlink } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import NextIcon from "@/assets/icons/next-icon";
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
import { Button } from "@/components/ui/button";
import { useToggleConnectedSocial } from "@/features/social-connections/facebook/hooks/use-social-media-toggle";
import { UserSocialToken } from "@/features/social-connections/facebook/types";

interface ConnectAccountProps {
  onConnect: () => void;
  onNext: () => void;
  isConnecting?: boolean;
  isConnected?: boolean;
  accounts?: UserSocialToken[];
  hasAccounts?: boolean;
  isLoading?: boolean;
}

export default function ConnectAccount({
  onConnect,
  onNext,
  isConnecting = false,
  accounts = [],
  hasAccounts = false,
  isLoading = false,
}: ConnectAccountProps) {
  const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<UserSocialToken | null>(null);
  const [disconnectingAccountId, setDisconnectingAccountId] = useState<number | null>(null);

  const toggleConnectedSocial = useToggleConnectedSocial();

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

  const handleReconnect = (_account: UserSocialToken) => {
    // Reconnect triggers the same OAuth flow
    // The backend should handle updating the existing account
    onConnect();
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="w-full overflow-hidden border-0 shadow-xl rounded-lg md:rounded-3xl p-4 sm:p-6 md:p-9 bg-white/35 dark:bg-white/10">
        <div className="flex flex-col h-[300px] items-center justify-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading accounts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden border-0 shadow-xl rounded-lg md:rounded-3xl p-4 sm:p-6 md:p-9 bg-white/35 dark:bg-white/10">
      <div className="flex flex-col gap-6 sm:gap-8 md:gap-12">
        {/* Header Section */}
        <div>
          <div className="flex justify-center mb-4 sm:mb-6 md:mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/10 blur-2xl rounded-full" />
              <div className="relative flex items-center gap-[-8px]">
                <div className="bg-white/40 dark:bg-black/20 p-2 sm:p-3 md:p-4 rounded-full! sm:rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                  <FacebookLogo className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14" />
                </div>
                <div className="bg-white/40 dark:bg-black/20 p-2 sm:p-3 md:p-4 rounded-full! sm:rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 -ml-2 sm:-ml-3 md:-ml-4">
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
                  You may refresh your connection below or continue to the next step.
                </p>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-medium leading-none text-center capitalize">
                  Connect Your Social Accounts
                </h2>
                <p className="text-sm font-normal leading-[140%] text-center text-muted-foreground">
                  Link your Facebook and Instagram accounts to unlock AI-powered content creation and comprehensive
                  social media management.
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
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    {/* Account Info */}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-[#1877F2] rounded-full text-white shadow-md shrink-0">
                        <FacebookLogo className="w-5 h-5 sm:w-6 sm:h-6" />
                      </div>
                      <div>
                        <h4 className="font-medium text-base sm:text-lg">{account.platformUserName}</h4>
                        <p className="text-xs sm:text-sm text-muted-foreground">Meta ID: {account.platformUserId}</p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button
                        onClick={() => handleReconnect(account)}
                        disabled={isConnecting}
                        variant="outline"
                        className="flex-1 sm:flex-none h-10 px-4 rounded-full text-sm font-medium text-[#1877F2] border-[#1877F2]/30 hover:bg-[#1877F2]/10"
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
                        className="flex-1 sm:flex-none h-10 px-4 rounded-full text-sm font-medium text-destructive border-destructive/30 hover:bg-destructive/10"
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
            {/* Add Another Account / Connect Button */}
            <Button
              onClick={onConnect}
              disabled={isConnecting}
              variant={hasAccounts ? "outline" : "default"}
              className={
                hasAccounts
                  ? "w-full h-13 py-3.75 px-8 rounded-full text-base font-medium leading-[140%] border-dashed border-2 flex items-center justify-center gap-2"
                  : "w-full h-13 py-3.75 px-8 rounded-full text-base font-medium leading-[140%] bg-[#1877F2] hover:bg-[#1877F2]/90 text-white flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
              }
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

            {/* Continue Button */}
            {hasAccounts && (
              <Button
                onClick={onNext}
                className="w-full h-13 py-3.75 px-8 rounded-full text-base font-medium leading-[140%] flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
              >
                Continue to Next Step
                <NextIcon className="text-white" />
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2 text-[10px] sm:text-xs text-muted-foreground">
            <Shield className="w-3 h-3" />
            <span>Your data is secure and will never be shared</span>
          </div>
        </div>
      </div>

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
    </div>
  );
}
