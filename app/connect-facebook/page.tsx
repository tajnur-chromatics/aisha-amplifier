"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFacebookCallback } from "@/features/social-connections/facebook/hooks/use-facebook-callback";
import { CheckCircle2, Loader2, RefreshCw, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function ConnectFacebookContent() {
  const searchParams = useSearchParams();
  const facebookCallback = useFacebookCallback();

  const [countdown, setCountdown] = useState<number | null>(null);
  const [hasAttempted, setHasAttempted] = useState(false);

  // Extract code and state from URL parameters
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  // Auto-close countdown effect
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

  // Handle Facebook callback on component mount
  useEffect(() => {
    if (code && state && !hasAttempted) {
      setHasAttempted(true);
      facebookCallback.mutate({ code, state });
    }
  }, [code, state, hasAttempted, facebookCallback]);

  // Handle successful callback - auto-close after 10 seconds
  useEffect(() => {
    if (facebookCallback.isSuccess && facebookCallback.data?.isSuccess) {
      setCountdown(10);
    }
  }, [facebookCallback.isSuccess, facebookCallback.data]);

  const handleRetry = () => {
    if (code && state) {
      setHasAttempted(false);
      facebookCallback.reset();
    }
  };

  const handleCloseManually = () => {
    window.close();
  };

  // Loading State
  if (facebookCallback.isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-zinc-100 dark:from-gray-950 dark:to-zinc-900 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="pb-4">
            <div className="flex justify-center mb-4">
              <Loader2 className="h-16 w-16 text-blue-500 animate-spin" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">
              Connecting Facebook...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Please wait while we connect your Facebook account to Aisha.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error State
  if (
    facebookCallback.isError ||
    (facebookCallback.data && !facebookCallback.data.isSuccess)
  ) {
    const errorMessage =
      facebookCallback.data?.message ||
      facebookCallback.error?.message ||
      "Connection failed";

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-zinc-100 dark:from-gray-950 dark:to-zinc-900 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="pb-4">
            <div className="flex justify-center mb-4">
              <XCircle className="h-16 w-16 text-red-500" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">
              Connection Failed
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">{errorMessage}</p>
            <div className="space-y-3">
              <Button
                onClick={handleRetry}
                className="w-full"
                size="lg"
                disabled={!code || !state}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              <Button
                onClick={handleCloseManually}
                variant="outline"
                className="w-full"
                size="lg"
              >
                Close Window
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Success State
  if (facebookCallback.isSuccess && facebookCallback.data?.isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-zinc-100 dark:from-gray-950 dark:to-zinc-900 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="pb-4">
            <div className="flex justify-center mb-4">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">
              Facebook Connected Successfully!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              {facebookCallback.data.message}
            </p>
            <p className="text-muted-foreground">
              Your Facebook account has been successfully connected to your
              account. You can now publish videos directly to Facebook from the
              platform.
            </p>
            {countdown !== null && (
              <div className="bg-green-50 dark:bg-green-950/30 p-3 rounded-lg">
                <p className="text-sm text-green-800 dark:text-green-200">
                  This window will close automatically in{" "}
                  <strong>{countdown}</strong> seconds
                </p>
              </div>
            )}
            <div className="pt-4">
              <Button
                onClick={handleCloseManually}
                className="w-full"
                size="lg"
              >
                Close this Window
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Default/Initial State (no code/state in URL)
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-zinc-100 dark:from-gray-950 dark:to-zinc-900 p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="pb-4">
          <CardTitle className="text-2xl font-bold text-foreground">
            Facebook Authentication
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Invalid authentication parameters. Please try connecting your
            Facebook account again.
          </p>
          <div className="pt-4">
            <Button
              onClick={handleCloseManually}
              variant="outline"
              className="w-full"
              size="lg"
            >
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-zinc-100 dark:from-gray-950 dark:to-zinc-900 p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="pb-4">
          <div className="flex justify-center mb-4">
            <Loader2 className="h-16 w-16 text-blue-500 animate-spin" />
          </div>
          <CardTitle className="text-2xl font-bold text-foreground">
            Loading...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Please wait while we prepare the Facebook connection page.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ConnectFacebookPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <ConnectFacebookContent />
    </Suspense>
  );
}
