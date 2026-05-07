"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "react-aria-components";
import { useTikTokAuth } from "../hooks/use-tiktok-auth";

export function ReconnectTikTokContainer() {
  const authMutation = useTikTokAuth();
  const isConnecting = authMutation.isPending;

  const handleConnect = () => {
    authMutation.mutate();
  };

  return (
    <Button
      onPress={handleConnect}
      isDisabled={isConnecting}
      className="py-2 px-8 cursor-pointer rounded-full text-base font-medium leading-[140%] bg-[#FFFFFF59] dark:bg-[#01020D66] hover:bg-[#FFFFFF59]/80 text-[#1877F2] flex items-center justify-center gap-2"
    >
      {isConnecting ? (
        <>
          <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
          Reconnecting...
        </>
      ) : (
        <>
          <RefreshCw className="h-4 w-4 sm:h-5 sm:w-5" />
          Reconnect
        </>
      )}
    </Button>
  );
}
