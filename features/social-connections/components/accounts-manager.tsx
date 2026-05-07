"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import InstagramAccounts from "@/features/social-connections/instagram/components/instagram-accounts";
import FacebookAccounts from "./facebook-accounts";
import PlatformGrid from "./platform-grid";
import TikTokAccount from "./tiktok-account";
import { TikTokBetaDialog } from "./tiktok-beta-dialog";

type SelectedPlatform = null | "facebook-instagram" | "instagram" | "tiktok";

const VALID_PLATFORMS: SelectedPlatform[] = ["facebook-instagram", "instagram", "tiktok"];

export default function AccountsManager() {
  const searchParams = useSearchParams();
  const platformParam = searchParams.get("platform");
  const initialPlatform = VALID_PLATFORMS.includes(platformParam as SelectedPlatform)
    ? (platformParam as SelectedPlatform)
    : null;

  const [selectedPlatform, setSelectedPlatform] = useState<SelectedPlatform>(initialPlatform);
  const [showTikTokBetaDialog, setShowTikTokBetaDialog] = useState(false);

  const handlePlatformClick = (platformId: string) => {
    if (platformId === "tiktok") {
      setShowTikTokBetaDialog(true);
      return;
    }
    if (platformId === "facebook-instagram" || platformId === "instagram") {
      setSelectedPlatform(platformId);
    }
  };

  const handleBack = () => {
    setSelectedPlatform(null);
  };

  const handleTikTokProceed = () => {
    setShowTikTokBetaDialog(false);
    setSelectedPlatform("tiktok");
  };

  if (selectedPlatform === "facebook-instagram") {
    return <FacebookAccounts onBack={handleBack} />;
  }

  if (selectedPlatform === "instagram") {
    return <InstagramAccounts onBack={handleBack} />;
  }

  if (selectedPlatform === "tiktok") {
    return <TikTokAccount onBack={handleBack} />;
  }

  return (
    <>
      <PlatformGrid onPlatformClick={handlePlatformClick} />
      <TikTokBetaDialog
        open={showTikTokBetaDialog}
        onOpenChange={setShowTikTokBetaDialog}
        onProceed={handleTikTokProceed}
      />
    </>
  );
}
