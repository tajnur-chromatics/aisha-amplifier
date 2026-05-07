"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, CheckCircle2, AlertCircle, Calendar } from "lucide-react";
import { format } from "date-fns";
import { useTikTokAuth } from "@/features/social-connections/tiktok/hooks/use-tiktok-auth";
import { useTikTokConnectionStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-connection-status";
import { useTikTokExpiryStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-expiry-status";
import { TIKTOK_EXPIRY_ALERTS } from "@/features/social-connections/tiktok/constants";
import { DisconnectTikTokContainer } from "@/features/social-connections/tiktok/components/disconnect-tiktok-container";
import OnboardingLayout from "@/features/social-studio/facebook-instagram/components/onboarding-layout";
import TikTokSidebarNavigation from "./tiktok-sidebar-navigation";
import { ReconnectTikTokContainer } from "@/features/social-connections/tiktok/components/reconnect-tiktok-container";

export function TikTokContainer() {
  const { data: connectionStatus, isLoading: isLoadingStatus } =
    useTikTokConnectionStatus();
  const authMutation = useTikTokAuth();
  const expiryStatus = useTikTokExpiryStatus(connectionStatus);

  const isConnected = connectionStatus?.isConnected;
  const isConnecting = authMutation.isPending;

  const handleConnect = () => {
    authMutation.mutate();
  };

  if (isLoadingStatus) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6">
      {/* Header */}
      <div className="text-center px-4 mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2">
          Social Studio
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Connect your social media accounts to create on-brand content
          tailored to your audience.
        </p>
      </div>

      {/* Two-Column Layout */}
      <OnboardingLayout
        sidebar={<TikTokSidebarNavigation isConnected={isConnected || false} />}
        content={
          <Card className="w-full border-0 shadow-xl bg-card">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">
                TikTok Connection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Connection Status */}
              {isConnected ? (
                <>
                  {/* Access Token Expiry Alerts */}
                  {expiryStatus.isAccessTokenExpired && (
                    <Alert
                      variant={TIKTOK_EXPIRY_ALERTS.accessTokenExpired.variant}
                    >
                      <TIKTOK_EXPIRY_ALERTS.accessTokenExpired.icon className="h-4 w-4" />
                      <AlertTitle>
                        {TIKTOK_EXPIRY_ALERTS.accessTokenExpired.title}
                      </AlertTitle>
                      <AlertDescription>
                        {TIKTOK_EXPIRY_ALERTS.accessTokenExpired.description()}
                      </AlertDescription>
                    </Alert>
                  )}
                  {expiryStatus.isAccessTokenExpiringSoon && (
                    <Alert
                      variant={
                        TIKTOK_EXPIRY_ALERTS.accessTokenExpiringSoon.variant
                      }
                    >
                      <TIKTOK_EXPIRY_ALERTS.accessTokenExpiringSoon.icon className="h-4 w-4" />
                      <AlertTitle>
                        {TIKTOK_EXPIRY_ALERTS.accessTokenExpiringSoon.title}
                      </AlertTitle>
                      <AlertDescription>
                        {TIKTOK_EXPIRY_ALERTS.accessTokenExpiringSoon.description(
                          expiryStatus.accessTokenDaysUntilExpiry
                        )}
                      </AlertDescription>
                    </Alert>
                  )}
                  {expiryStatus.isAccessTokenExpiringWarning && (
                    <Alert
                      variant={
                        TIKTOK_EXPIRY_ALERTS.accessTokenExpiringWarning.variant
                      }
                    >
                      <TIKTOK_EXPIRY_ALERTS.accessTokenExpiringWarning.icon className="h-4 w-4" />
                      <AlertTitle>
                        {TIKTOK_EXPIRY_ALERTS.accessTokenExpiringWarning.title}
                      </AlertTitle>
                      <AlertDescription>
                        {TIKTOK_EXPIRY_ALERTS.accessTokenExpiringWarning.description(
                          expiryStatus.accessTokenDaysUntilExpiry
                        )}
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Refresh Token Expiry Alerts */}
                  {expiryStatus.isRefreshTokenExpired && (
                    <Alert
                      variant={TIKTOK_EXPIRY_ALERTS.refreshTokenExpired.variant}
                    >
                      <TIKTOK_EXPIRY_ALERTS.refreshTokenExpired.icon className="h-4 w-4" />
                      <AlertTitle>
                        {TIKTOK_EXPIRY_ALERTS.refreshTokenExpired.title}
                      </AlertTitle>
                      <AlertDescription>
                        {TIKTOK_EXPIRY_ALERTS.refreshTokenExpired.description()}
                      </AlertDescription>
                    </Alert>
                  )}
                  {expiryStatus.isRefreshTokenExpiringSoon && (
                    <Alert
                      variant={
                        TIKTOK_EXPIRY_ALERTS.refreshTokenExpiringSoon.variant
                      }
                    >
                      <TIKTOK_EXPIRY_ALERTS.refreshTokenExpiringSoon.icon className="h-4 w-4" />
                      <AlertTitle>
                        {TIKTOK_EXPIRY_ALERTS.refreshTokenExpiringSoon.title}
                      </AlertTitle>
                      <AlertDescription>
                        {TIKTOK_EXPIRY_ALERTS.refreshTokenExpiringSoon.description(
                          expiryStatus.refreshTokenDaysUntilExpiry
                        )}
                      </AlertDescription>
                    </Alert>
                  )}
                  {expiryStatus.isRefreshTokenExpiringWarning && (
                    <Alert
                      variant={
                        TIKTOK_EXPIRY_ALERTS.refreshTokenExpiringWarning.variant
                      }
                    >
                      <TIKTOK_EXPIRY_ALERTS.refreshTokenExpiringWarning.icon className="h-4 w-4" />
                      <AlertTitle>
                        {TIKTOK_EXPIRY_ALERTS.refreshTokenExpiringWarning.title}
                      </AlertTitle>
                      <AlertDescription>
                        {TIKTOK_EXPIRY_ALERTS.refreshTokenExpiringWarning.description(
                          expiryStatus.refreshTokenDaysUntilExpiry
                        )}
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Success message when no expiry issues */}
                  {!expiryStatus.hasAnyExpiry &&
                    !expiryStatus.hasAnyWarning && (
                      <Alert className="bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800">
                        <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <AlertDescription className="text-green-800 dark:text-green-200">
                          Your TikTok account is connected and ready to use.
                        </AlertDescription>
                      </Alert>
                    )}

                  {/* Connected Account Info */}
                  {connectionStatus?.displayName && (
                    <div className="flex items-center gap-4 p-4 bg-card dark:bg-slate-900 rounded-lg">
                      <Avatar className="h-16 w-16">
                        <AvatarImage
                          src={connectionStatus?.avatarUrl}
                          alt={connectionStatus?.displayName}
                        />
                        <AvatarFallback className="text-lg">
                          {connectionStatus?.displayName
                            ?.charAt(0)
                            .toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-semibold text-lg">
                          {connectionStatus?.displayName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Connected TikTok Account
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Token Information */}
                  {(connectionStatus?.accessTokenExpiresAtUtc ||
                    connectionStatus?.refreshTokenExpiresAtUtc) && (
                    <div className="p-4 bg-card dark:bg-slate-900 rounded-lg space-y-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Token Information</span>
                      </div>
                      <div className="grid gap-2 text-sm">
                        {connectionStatus?.accessTokenExpiresAtUtc && (
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">
                              Access Token Expires
                            </span>
                            <span className="font-medium">
                              {format(
                                new Date(
                                  connectionStatus.accessTokenExpiresAtUtc
                                ),
                                "MMM d, yyyy"
                              )}
                            </span>
                          </div>
                        )}
                        {connectionStatus?.refreshTokenExpiresAtUtc && (
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">
                              Refresh Token Expires
                            </span>
                            <span className="font-medium">
                              {format(
                                new Date(
                                  connectionStatus.refreshTokenExpiresAtUtc
                                ),
                                "MMM d, yyyy"
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Disconnect Button */}
                  <div className="flex justify-end gap-3 items-center">
                    <ReconnectTikTokContainer />
                    <DisconnectTikTokContainer />
                  </div>
                </>
              ) : (
                <>
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Connect your TikTok account to publish videos directly to
                      TikTok from the platform.
                    </AlertDescription>
                  </Alert>

                  {/* Connect Button */}
                  <div className="flex flex-col items-center gap-4 py-8">
                    <div className="text-center space-y-2">
                      <h3 className="text-lg font-semibold">
                        Connect Your TikTok Account
                      </h3>
                      <p className="text-sm text-muted-foreground max-w-md">
                        Link your TikTok account to unlock seamless video
                        publishing and content management.
                      </p>
                    </div>
                    <Button
                      size="lg"
                      onClick={handleConnect}
                      disabled={isConnecting}
                      className="w-full max-w-xs"
                    >
                      {isConnecting ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Connecting...
                        </>
                      ) : (
                        "Connect with TikTok"
                      )}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        }
      />
    </div>
  );
}
