"use client";

import { useTikTokDisconnect } from "../hooks/use-tiktok-disconnect";
import { DisconnectTikTokPresentation } from "./disconnect-tiktok-presentation";

export function DisconnectTikTokContainer() {
  const disconnectMutation = useTikTokDisconnect();

  const handleDisconnect = () => {
    disconnectMutation.mutate();
  };

  return (
    <DisconnectTikTokPresentation
      isDisconnecting={disconnectMutation.isPending}
      onDisconnect={handleDisconnect}
    />
  );
}
