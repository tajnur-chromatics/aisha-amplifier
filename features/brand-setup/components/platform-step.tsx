"use client";

import { ArrowLeft, Check, Link, Loader2, Plus } from "lucide-react";
import { AnimatePresence, motion, Variants } from "motion/react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import DoubleArrow from "@/assets/icons/onboarding/double-arrow";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import MetaLogo from "@/assets/logos/meta-color";
import TiktokLogo from "@/assets/logos/tiktok";
import XLogo from "@/assets/logos/x";
import YoutubeLogo from "@/assets/logos/youtube";
import { Button } from "@/components/ui/button";
import { useBrandSetup } from "@/context/brand-setup-context";
import { useBrandSetupTransition } from "@/context/brand-setup-transition-context";
import { useBrand } from "@/features/brand/hooks";
import { AddMoreAccountDialog, type ConnectedAccount } from "@/features/brand-setup/components/add-more-account-dialog";
import { getPreviousPathForFlow } from "@/features/brand-setup/config/brand-setup-steps";
import { OnboardingPageHeader } from "@/features/onboarding/components/onboarding-page-header";
import { FacebookPrerequisitesModal } from "@/features/social-connections/facebook/components/facebook-prerequisites-modal";
import { useFacebookAuth } from "@/features/social-connections/facebook/hooks/use-facebook-auth";
import { useFacebookPrerequisitesModal } from "@/features/social-connections/facebook/hooks/use-facebook-prerequisites-modal";
import { useUserSocialTokens } from "@/features/social-connections/facebook/hooks/use-user-social-tokens";
import { InstagramPrerequisitesModal } from "@/features/social-connections/instagram/components/instagram-prerequisites-modal";
import { useInstagramDirectAccounts } from "@/features/social-connections/instagram/hooks/use-instagram-accounts";
import { useInstagramAuth } from "@/features/social-connections/instagram/hooks/use-instagram-auth";
import { useInstagramPrerequisitesModal } from "@/features/social-connections/instagram/hooks/use-instagram-prerequisites-modal";
import { useTikTokAuth } from "@/features/social-connections/tiktok/hooks/use-tiktok-auth";
import { useTikTokConnectionStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-connection-status";
import { cn } from "@/lib/utils";

type PlatformId = "meta" | "instagram" | "tiktok" | "youtube" | "twitter";

interface Platform {
  id: PlatformId;
  name: string;
  description: string;
  icons: React.FC<{ className?: string }>[];
  available: boolean;
}

const PLATFORMS: Platform[] = [
  {
    id: "meta",
    name: "Meta (Facebook & Instagram)",
    description: "Connect both with one login",
    icons: [MetaLogo],
    available: true,
  },
  {
    id: "instagram",
    name: "Instagram",
    description: "Publish to Instagram and get insights directly",
    icons: [InstagramLogo],
    available: true,
  },
  {
    id: "tiktok",
    name: "TikTok",
    description: "Share short videos and grow your audience",
    icons: [TiktokLogo],
    available: true,
  },
  {
    id: "youtube",
    name: "YouTube",
    description: "Coming Soon",
    icons: [YoutubeLogo],
    available: false,
  },
  {
    id: "twitter",
    name: "X (Twitter)",
    description: "Coming Soon",
    icons: [XLogo],
    available: false,
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.15,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      type: "spring",
      stiffness: 120,
      damping: 18,
    },
  },
};

const checkVariants: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 20,
      delay: 0.1,
    },
  },
};

export function PlatformStep() {
  const pathname = usePathname();
  const { navigateWithTransition } = useBrandSetupTransition();
  const { completeStep, brandId, steps, currentStep } = useBrandSetup();

  const { data: brand } = useBrand(brandId ?? undefined);

  const { proceedWithAuth: connectFacebook, isPending: isConnectingFacebook } = useFacebookAuth();
  const prerequisitesModal = useFacebookPrerequisitesModal();
  const instagramPrerequisitesModal = useInstagramPrerequisitesModal();
  const { data: facebookTokens, isLoading: isLoadingFacebook } = useUserSocialTokens();
  const isFacebookConnected = (facebookTokens?.filter((token) => token.loginMethod === "meta")?.length ?? 0) > 0;

  const instagramAuth = useInstagramAuth();
  const { data: instagramDirectAccounts, isLoading: isLoadingInstagram } = useInstagramDirectAccounts();
  const isInstagramDirectConnected = (instagramDirectAccounts?.length ?? 0) > 0;

  const tiktokAuth = useTikTokAuth();
  const { data: tiktokConnectionStatus, isLoading: isLoadingTikTok } = useTikTokConnectionStatus();
  const isTikTokConnected = tiktokConnectionStatus?.isConnected ?? false;

  const isLoadingConnections = isLoadingFacebook || isLoadingInstagram || isLoadingTikTok;

  const [addMorePlatform, setAddMorePlatform] = useState<PlatformId | null>(null);

  const getConnectedAccounts = (platformId: PlatformId): ConnectedAccount[] => {
    if (platformId === "meta") {
      return (
        facebookTokens
          ?.filter((t) => t.loginMethod === "meta")
          .map((t) => ({
            name: t.platformUserName ?? "Facebook account",
            avatar:
              t.platformProfilePicUrl ??
              (t.platformUserId
                ? `https://graph.facebook.com/v19.0/${t.platformUserId}/picture?type=large`
                : undefined),
          })) ?? []
      );
    }
    if (platformId === "instagram") {
      return (
        instagramDirectAccounts?.map((a) => ({
          name: a.platformUserName ?? "Instagram account",
        })) ?? []
      );
    }
    if (platformId === "tiktok" && tiktokConnectionStatus?.isConnected) {
      return [
        {
          name: tiktokConnectionStatus.displayName ?? "TikTok account",
          avatar: tiktokConnectionStatus.avatarUrl ?? undefined,
        },
      ];
    }
    return [];
  };

  const getPlatformIcon = (platformId: PlatformId) => {
    if (platformId === "meta") return FacebookLogo;
    if (platformId === "instagram") return InstagramLogo;
    if (platformId === "tiktok") return TiktokLogo;
    return FacebookLogo;
  };

  const getPlatformDisplayName = (platformId: PlatformId) => {
    return PLATFORMS.find((p) => p.id === platformId)?.name ?? "";
  };

  const handleConfirmAddMore = () => {
    if (addMorePlatform) {
      // For meta platform, show prerequisites modal first
      if (addMorePlatform === "meta") {
        prerequisitesModal.openModal();
        // Don't close the dialog yet - it will be closed after prerequisites are confirmed
      } else if (addMorePlatform === "instagram") {
        // For Instagram direct, show Instagram prerequisites modal first
        instagramPrerequisitesModal.openModal();
        // Don't close the dialog yet - it will be closed after prerequisites are confirmed
      } else {
        // For other platforms, connect directly
        handleConnect(addMorePlatform);
        setAddMorePlatform(null);
      }
    }
  };

  // Handle proceeding after prerequisites modal
  const handleProceedAfterPrerequisites = () => {
    prerequisitesModal.closeModal();
    setAddMorePlatform(null);
    // Connect Facebook/Instagram after prerequisites are confirmed
    connectFacebook();
  };

  // Handle proceeding after Instagram prerequisites modal
  const handleProceedAfterInstagramPrerequisites = () => {
    instagramPrerequisitesModal.closeModal();
    setAddMorePlatform(null);
    // Connect Instagram after prerequisites are confirmed
    instagramAuth.proceedWithAuth();
  };

  const handleConnect = (platformId: PlatformId) => {
    if (platformId === "meta") {
      // Show prerequisites modal first for Facebook/Instagram
      prerequisitesModal.openModal();
    } else if (platformId === "instagram") {
      // Show prerequisites modal first for Instagram direct
      instagramPrerequisitesModal.openModal();
    } else if (platformId === "tiktok") {
      tiktokAuth.proceedWithAuth();
    }
  };

  const isConnected = (platformId: PlatformId): boolean => {
    if (platformId === "meta") return isFacebookConnected;
    if (platformId === "instagram") return isInstagramDirectConnected;
    if (platformId === "tiktok") return isTikTokConnected;
    return false;
  };

  const isConnecting = (platformId: PlatformId): boolean => {
    if (platformId === "meta") return isConnectingFacebook;
    if (platformId === "instagram") return instagramAuth.isPending;
    if (platformId === "tiktok") return tiktokAuth.isPending;
    return false;
  };

  const isCheckingConnection = (platformId: PlatformId): boolean => {
    if (platformId === "meta") return isLoadingFacebook;
    if (platformId === "instagram") return isLoadingInstagram;
    if (platformId === "tiktok") return isLoadingTikTok;
    return false;
  };

  const nextStep = steps.find((s) => s.step === currentStep + 1);
  const nextPath = nextStep?.path ?? steps[steps.length - 1].path;

  const handleContinue = () => {
    completeStep(currentStep);
    navigateWithTransition(nextPath);
  };

  const handlePrevious = () => {
    navigateWithTransition(getPreviousPathForFlow(pathname ?? "", steps));
  };

  const hasAnyConnection = isFacebookConnected || isInstagramDirectConnected || isTikTokConnected;
  const brandName = brand?.name ?? "your brand";

  return (
    <div>
      <OnboardingPageHeader
        title={`Connect platforms for ${brandName}`}
        description="Connect social accounts that belong to this brand. Aisha will group them automatically."
        align="left"
      />

      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-3 mt-8">
        {PLATFORMS.map((platform) => {
          const checkingConnection = isCheckingConnection(platform.id);
          const connected = isConnected(platform.id);
          const connecting = isConnecting(platform.id);

          const getDescription = () => {
            if (platform.id === "meta" && isFacebookConnected) {
              const count = facebookTokens?.filter((token) => token.loginMethod === "meta")?.length ?? 0;
              return `${count} account${count > 1 ? "s" : ""} connected`;
            }
            if (platform.id === "instagram" && isInstagramDirectConnected) {
              const count = instagramDirectAccounts?.length ?? 0;
              return `${count} account${count > 1 ? "s" : ""} connected`;
            }
            if (platform.id === "tiktok" && isTikTokConnected) {
              return tiktokConnectionStatus?.displayName
                ? `Connected as ${tiktokConnectionStatus.displayName}`
                : "Account connected";
            }
            return platform.description;
          };

          return (
            <motion.div
              key={platform.id}
              variants={itemVariants}
              whileHover={platform.available && !connected ? { scale: 1.01 } : undefined}
              className={cn(
                "group relative flex items-center justify-between p-4 rounded-2xl border transition-all duration-300",
                connected
                  ? "bg-emerald-50/50 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/20 shadow-[0_0_20px_-6px_rgba(16,185,129,0.15)]"
                  : platform.available
                    ? "bg-white dark:bg-white/4 border-gray-200/80 dark:border-white/10 hover:border-primary/30 dark:hover:border-primary/20 hover:shadow-[0_4px_24px_-8px_rgba(59,92,204,0.12)]"
                    : "bg-gray-50/50 dark:bg-white/2 border-gray-100 dark:border-white/5 opacity-60",
              )}
            >
              {/* Subtle gradient highlight on hover for available platforms */}
              {platform.available && !connected && (
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              )}

              {/* Connected glow accent */}
              {connected && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"
                />
              )}

              <div className="flex items-center gap-3.5 relative z-10">
                <div className="relative flex items-center -space-x-2">
                  {platform.icons.map((Icon, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={platform.available ? { scale: 1.1, rotate: -3 } : undefined}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      className={cn(
                        "w-11 h-11 rounded-xl flex items-center justify-center shadow-sm transition-shadow duration-300",
                        connected
                          ? "bg-white dark:bg-emerald-500/10 shadow-emerald-100 dark:shadow-none"
                          : platform.available
                            ? "bg-white dark:bg-white/10 group-hover:shadow-md"
                            : "bg-gray-100 dark:bg-white/5",
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </motion.div>
                  ))}

                  {/* Connected badge overlay */}
                  <AnimatePresence>
                    {connected && (
                      <motion.div
                        variants={checkVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shadow-sm shadow-emerald-200 dark:shadow-none z-10"
                      >
                        <Check className="w-3 h-3 text-white" strokeWidth={3} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div>
                  <p
                    className={cn(
                      "font-semibold text-[15px] transition-colors duration-200",
                      connected ? "text-emerald-900 dark:text-emerald-100" : "text-foreground",
                    )}
                  >
                    {platform.name}
                  </p>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={getDescription()}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className={cn(
                        "text-sm",
                        connected ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
                      )}
                    >
                      {getDescription()}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              <div className="relative z-10">
                {platform.available && checkingConnection ? (
                  <div className="w-[110px] flex justify-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    >
                      <Loader2 className="h-5 w-5 text-muted-foreground" />
                    </motion.div>
                  </div>
                ) : platform.available ? (
                  <AnimatePresence mode="wait">
                    {["meta", "instagram", "tiktok"].includes(platform.id) && connected ? (
                      <motion.div
                        key="connect-more"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                      >
                        <Button
                          data-testid={`connect-more-${platform.id}`}
                          size="sm"
                          variant="outline"
                          onClick={() => setAddMorePlatform(platform.id)}
                          disabled={connecting}
                          className={cn(
                            "rounded-xl border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300",
                            "hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:border-emerald-300 dark:hover:border-emerald-500/40",
                            "transition-all duration-200 font-medium px-4 gap-1.5",
                          )}
                        >
                          {connecting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Connecting...
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              Add More
                            </>
                          )}
                        </Button>
                      </motion.div>
                    ) : connected ? (
                      <motion.div
                        key="connected"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          disabled
                          className="rounded-xl border-emerald-300 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 font-medium gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Connected
                        </Button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="connect"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                      >
                        <Button
                          data-testid={`connect-${platform.id}`}
                          size="sm"
                          onClick={() => handleConnect(platform.id)}
                          disabled={connecting}
                          className={cn(
                            "rounded-xl bg-[#3B5CCC] hover:bg-[#3B5CCC]/90 px-5 font-medium gap-1.5",
                            "shadow-[0_2px_8px_-2px_rgba(59,92,204,0.4)] hover:shadow-[0_4px_16px_-4px_rgba(59,92,204,0.5)]",
                            "transition-all duration-200 active:scale-[0.97]",
                          )}
                        >
                          {connecting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Connecting...
                            </>
                          ) : (
                            <>
                              <Link className="w-3.5 h-3.5" />
                              Connect
                            </>
                          )}
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                ) : (
                  <span className="text-xs font-medium text-muted-foreground/60 tracking-wide uppercase px-3 py-1.5 rounded-lg bg-gray-100/60 dark:bg-white/5">
                    Coming Soon
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Footer Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex gap-3 mt-8"
      >
        <Button
          variant="outline"
          onClick={handlePrevious}
          className="h-12 px-6 rounded-xl border-gray-200 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>
        <Button
          onClick={handleContinue}
          disabled={isLoadingConnections || !hasAnyConnection}
          className="flex-1 h-12 rounded-xl hover:opacity-90 transition-all duration-200 active:scale-[0.98] shadow-[0_2px_12px_-4px_rgba(59,92,204,0.3)]"
        >
          Continue
          <DoubleArrow className="w-3 h-3 ml-2" />
        </Button>
      </motion.div>

      {addMorePlatform && (
        <AddMoreAccountDialog
          open={!!addMorePlatform}
          onClose={() => setAddMorePlatform(null)}
          onConfirm={handleConfirmAddMore}
          platformName={getPlatformDisplayName(addMorePlatform)}
          platformIcon={getPlatformIcon(addMorePlatform)}
          connectedAccounts={getConnectedAccounts(addMorePlatform)}
        />
      )}

      {/* Prerequisites Modal for Facebook/Instagram */}
      <FacebookPrerequisitesModal
        isOpen={prerequisitesModal.isModalOpen}
        onClose={prerequisitesModal.closeModal}
        onProceed={handleProceedAfterPrerequisites}
      />

      {/* Prerequisites Modal for Instagram Direct */}
      <InstagramPrerequisitesModal
        isOpen={instagramPrerequisitesModal.isModalOpen}
        onClose={instagramPrerequisitesModal.closeModal}
        onProceed={handleProceedAfterInstagramPrerequisites}
      />
    </div>
  );
}
