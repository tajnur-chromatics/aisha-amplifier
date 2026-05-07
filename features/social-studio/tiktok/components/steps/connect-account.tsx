"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  Calendar,
} from "lucide-react";
import { format } from "date-fns";
import { DisconnectTikTokContainer } from "@/features/social-connections/tiktok/components/disconnect-tiktok-container";
import { ReconnectTikTokContainer } from "@/features/social-connections/tiktok/components/reconnect-tiktok-container";
import NextIcon from "@/assets/icons/next-icon";

interface ConnectAccountProps {
  onConnect: () => void;
  onNext: () => void;
  isConnecting: boolean;
  isConnected: boolean;
  connectionStatus?: {
    isConnected: boolean;
    displayName?: string;
    avatarUrl?: string;
    accessTokenExpiresAtUtc?: string;
    refreshTokenExpiresAtUtc?: string;
  };
  expiryStatus: {
    hasAnyExpiry: boolean;
    hasAnyWarning: boolean;
  };
}

export default function ConnectAccount({
  onConnect,
  onNext,
  isConnecting,
  isConnected,
  connectionStatus,
  expiryStatus,
}: ConnectAccountProps) {
  return (
    <Card className="w-full border-0 shadow-xl bg-card">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">TikTok Connection</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {isConnected ? (
          <>
            {/* Success message when no expiry issues */}
            {!expiryStatus.hasAnyExpiry && !expiryStatus.hasAnyWarning && (
              <Alert className="bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800">
                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                <AlertDescription className="text-green-800 dark:text-green-200">
                  Your TikTok account is connected and ready to use.
                </AlertDescription>
              </Alert>
            )}

            {/* Connected Account Info */}
            {connectionStatus?.displayName && (
              <div className="flex items-center gap-4 py-6 px-5 rounded-[20px] bg-white/40 dark:bg-white/5">
                <Avatar className="h-16 w-16">
                  <AvatarImage
                    src={connectionStatus?.avatarUrl}
                    alt={connectionStatus?.displayName}
                  />
                  <AvatarFallback className="text-lg">
                    {connectionStatus?.displayName?.charAt(0).toUpperCase()}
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
              <div className="p-4 py-6 px-5 rounded-[20px] bg-white/40 dark:bg-white/5 space-y-3">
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
                          new Date(connectionStatus.accessTokenExpiresAtUtc),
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
                          new Date(connectionStatus.refreshTokenExpiresAtUtc),
                          "MMM d, yyyy"
                        )}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex gap-3">
                <ReconnectTikTokContainer />
                <DisconnectTikTokContainer />
              </div>
              <Button
                onClick={onNext}
                className="h-11 px-6 rounded-full text-base font-medium w-full sm:w-auto"
              >
                Continue
                <NextIcon className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </>
        ) : (
          <>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Connect your TikTok account to publish videos directly to TikTok
                from the platform.
              </AlertDescription>
            </Alert>

            {/* Connect Button */}
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="text-center space-y-2">
                <h3 className="text-lg font-semibold">
                  Connect Your TikTok Account
                </h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Link your TikTok account to unlock seamless video publishing
                  and content management.
                </p>
              </div>
              <Button
                size="lg"
                onClick={onConnect}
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
  );
}
