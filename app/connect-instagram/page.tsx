"use client";

import { AxiosError } from "axios";
import { CheckCircle2, Loader2, RefreshCw, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useInstagramAuth } from "@/features/social-connections/instagram/hooks/use-instagram-auth";
import { useInstagramCallback } from "@/features/social-connections/instagram/hooks/use-instagram-callback";

function ConnectInstagramContent() {
  const searchParams = useSearchParams();
  const instagramCallback = useInstagramCallback();
  const instagramAuth = useInstagramAuth();

  const [countdown, setCountdown] = useState<number | null>(null);
  const [hasAttempted, setHasAttempted] = useState(false);

  const code = searchParams.get("code");
  const state = searchParams.get("state");

  useEffect(() => {
    if (countdown !== null && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      window.close();
    }
  }, [countdown]);

  useEffect(() => {
    if (code && state && !hasAttempted) {
      setHasAttempted(true);
      instagramCallback.mutate({ code, state });
    }
  }, [code, state, hasAttempted, instagramCallback]);

  useEffect(() => {
    if (instagramCallback.isSuccess && instagramCallback.data?.isSuccess) {
      setCountdown(10);
    }
  }, [instagramCallback.isSuccess, instagramCallback.data]);

  const handleRetry = () => {
    instagramAuth.proceedWithAuth();
    window.close();
  };

  const handleCloseManually = () => {
    window.close();
  };

  if (instagramCallback.isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-950 dark:to-purple-950 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="pb-4">
            <div className="flex justify-center mb-4">
              <Loader2 className="h-16 w-16 text-purple-500 animate-spin" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">Connecting Instagram...</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Please wait while we connect your Instagram account to Aisha.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (instagramCallback.isError || (instagramCallback.data && !instagramCallback.data.isSuccess)) {
    const error = instagramCallback.error as AxiosError<{ message: string }>;
    const errorMessage = error?.response?.data?.message || error?.message || "Connection failed";
    const alreadyConnected = errorMessage.toLowerCase().includes("already connected");

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-950 dark:to-purple-950 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="pb-4">
            <div className="flex justify-center mb-4">
              <XCircle className="h-16 w-16 text-red-500" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">Connection Failed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground font-medium">{errorMessage}</p>
            <div className="space-y-3">
              {!alreadyConnected && (
                <Button onClick={handleRetry} className="w-full" size="lg" disabled={!code || !state}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
              )}
              <Button onClick={handleCloseManually} variant="outline" className="w-full" size="lg">
                Close Window
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (instagramCallback.isSuccess && instagramCallback.data?.isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-950 dark:to-purple-950 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="pb-4">
            <div className="flex justify-center mb-4">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">Instagram Connected Successfully!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">{instagramCallback.data.message}</p>
            <p className="text-muted-foreground">
              Your Instagram account has been successfully connected to your account. You can now manage your Instagram
              presence from the platform.
            </p>
            {countdown !== null && (
              <div className="bg-purple-50 dark:bg-purple-950/30 p-3 rounded-lg">
                <p className="text-sm text-purple-800 dark:text-purple-200">
                  This window will close automatically in <strong>{countdown}</strong> seconds
                </p>
              </div>
            )}
            <div className="pt-4">
              <Button onClick={handleCloseManually} className="w-full" size="lg">
                Close this Window
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-950 dark:to-purple-950 p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="pb-4">
          <CardTitle className="text-2xl font-bold text-foreground">Instagram Authentication</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Invalid authentication parameters. Please try connecting your Instagram account again.
          </p>
          <div className="pt-4">
            <Button onClick={handleCloseManually} variant="outline" className="w-full" size="lg">
              Close Window
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-950 dark:to-purple-950 p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="pb-4">
          <div className="flex justify-center mb-4">
            <Loader2 className="h-16 w-16 text-purple-500 animate-spin" />
          </div>
          <CardTitle className="text-2xl font-bold text-foreground">Loading...</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Please wait while we prepare the Instagram connection page.</p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ConnectInstagramPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <ConnectInstagramContent />
    </Suspense>
  );
}
