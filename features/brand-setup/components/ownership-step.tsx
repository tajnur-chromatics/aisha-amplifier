"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, LucideCircleCheckBig } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

import BrandIcon from "@/assets/icons/onboarding/brand-icon";
import DoubleArrow from "@/assets/icons/onboarding/double-arrow";
import TikTokLogo from "@/assets/icons/tiktok-icon";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth/auth-context";
import { useBrandSetup } from "@/context/brand-setup-context";
import { useBrandSetupTransition } from "@/context/brand-setup-transition-context";
import { useBrand, useConnectedPages } from "@/features/brand/hooks";
import { getPreviousPathForFlow } from "@/features/brand-setup/config/brand-setup-steps";
import { OnboardingPageHeader } from "@/features/onboarding/components/onboarding-page-header";
import { ApiOnboardingStep } from "@/features/onboarding/config/onboarding-config";
import { cn } from "@/lib/utils";

interface DisplayPage {
  id: string;
  name: string;
  platform: "meta" | "instagram" | "tiktok";
  pictureUrl?: string;
}

const PLATFORM_CONFIG = {
  meta: { label: "Facebook", icon: FacebookLogo },
  instagram: { label: "Instagram", icon: InstagramLogo },
  tiktok: { label: "TikTok", icon: TikTokLogo },
};

const AVATAR_GRADIENTS = [
  "bg-gradient-to-br from-purple-400 to-pink-400",
  "bg-gradient-to-br from-blue-400 to-cyan-400",
  "bg-gradient-to-br from-orange-400 to-red-400",
];

function PageAvatar({ name, gradient, pictureUrl }: { name: string; gradient: string; pictureUrl?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed || !pictureUrl) {
    return (
      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold", gradient)}>
        {name.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <Image
      width={40}
      height={40}
      src={pictureUrl}
      alt={name}
      className="w-10 h-10 rounded-full object-cover"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export function OwnershipStep() {
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const { user } = useAuth();
  const { navigateWithTransition } = useBrandSetupTransition();
  const { completeStep, brandId, steps, currentStep, flowType } = useBrandSetup();

  const { data: brand } = useBrand(brandId ?? undefined);
  const { data: connectedPagesData } = useConnectedPages(brandId ?? undefined);

  const displayPages = useMemo(() => {
    if (!connectedPagesData) return [];

    const pages: DisplayPage[] = [];

    connectedPagesData.forEach((socialToken) => {
      socialToken.connectedPages
        .filter((page) => page.isConnected)
        .forEach((page) => {
          pages.push({
            id: `${page.loginMethod}-${page.pageId}`,
            name: page.pageName || "",
            platform: page.loginMethod as "meta" | "instagram" | "tiktok",
            pictureUrl: page.pageProfilePicUrl || "",
          });
        });
    });

    return pages;
  }, [connectedPagesData]);

  const groupedPages = useMemo(() => {
    return displayPages.reduce(
      (acc, page) => {
        if (!acc[page.platform]) acc[page.platform] = [];
        acc[page.platform].push(page);
        return acc;
      },
      {} as Record<string, DisplayPage[]>,
    );
  }, [displayPages]);

  // Show skeleton until both brand and connected pages data are available.
  // During normal flow, React Query cache from previous steps provides instant data.
  // On page reload, data is fetched fresh while skeleton is shown.
  const isLoading = !brand || !connectedPagesData;

  const nextStep = steps.find((s) => s.step === currentStep + 1);
  const nextPath = nextStep?.path ?? steps[steps.length - 1].path;

  const handleContinue = () => {
    // Invalidate social token and connected pages queries early so they refetch
    // before the dashboard loads, preventing ConnectPagesGate from flashing
    queryClient.invalidateQueries({
      queryKey: ["facebook-user-social-tokens"],
    });
    queryClient.invalidateQueries({
      queryKey: ["brand", brandId, "connected-pages"],
    });

    // Manually updating the onboardingStep
    if (user && flowType === "onboarding") {
      queryClient.setQueryData(["currentUser"], {
        ...user,
        onboardingStep: ApiOnboardingStep.CONTENT,
      });
    }

    completeStep(currentStep);
    navigateWithTransition(nextPath);
  };

  const handlePrevious = () => {
    navigateWithTransition(getPreviousPathForFlow(pathname ?? "", steps));
  };

  if (isLoading) {
    return (
      <div>
        <OnboardingPageHeader
          title="Confirm brand ownership"
          description="Review the accounts connected to your brand."
          align="left"
        />
        <div className="mt-8 p-4 rounded-xl bg-[#F7F7F7] dark:bg-white/5 animate-pulse">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-muted" />
            <div className="space-y-2">
              <div className="h-4 w-32 rounded bg-muted" />
              <div className="h-3 w-20 rounded bg-muted" />
            </div>
          </div>
          <div className="h-3 w-16 rounded bg-muted mb-2" />
          <div className="p-3 rounded-xl bg-white dark:bg-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted" />
              <div className="h-4 w-24 rounded bg-muted" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <OnboardingPageHeader
        title={<>Confirm brand ownership</>}
        description="Review the accounts connected to your brand."
        align="left"
      />

      <motion.div
        className="mt-8 p-4 rounded-xl bg-[#F7F7F7] dark:bg-white/5"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <motion.div
          className="flex items-center gap-3 mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.15 }}
        >
          <div className="w-12 h-12 rounded-xl bg-white dark:bg-white/10 flex items-center justify-center shadow-sm">
            <BrandIcon className="w-7 h-7" />
          </div>
          <div>
            <p className="font-semibold text-[#20263A] dark:text-white/80">{brand?.name ?? "Your Brand"}</p>
            <p className="text-sm text-muted-foreground">{brand?.categories ?? ""}</p>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {Object.entries(groupedPages).map(([platform, pages], groupIndex) => {
            const config = PLATFORM_CONFIG[platform as keyof typeof PLATFORM_CONFIG];

            return (
              <motion.div
                key={platform}
                className="mt-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: groupIndex * 0.15,
                  ease: "easeOut",
                }}
              >
                <p className="text-sm text-muted-foreground mb-2">{config.label}</p>

                <div className="space-y-2">
                  {pages.map((page, index) => (
                    <motion.div
                      key={page.id}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.35,
                        delay: groupIndex * 0.15 + (index + 1) * 0.08,
                        ease: "easeOut",
                      }}
                      className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-white/10 transition-shadow hover:shadow-md"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <PageAvatar
                            name={page.name}
                            gradient={AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length]}
                            pictureUrl={page.pictureUrl}
                          />
                          <div className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-white dark:bg-black/40 shadow-sm flex items-center justify-center">
                            <config.icon className="w-2.5 h-2.5" />
                          </div>
                        </div>

                        <div>
                          <p className="font-medium text-[#20263A] dark:text-white/80 text-sm">
                            {page.platform === "instagram"
                              ? page.name.trim().startsWith("@")
                                ? page.name
                                : page.name.trim()
                                  ? `@${page.name}`
                                  : page.name
                              : page.name}
                          </p>
                        </div>
                      </div>

                      <LucideCircleCheckBig className="w-5 h-5 text-primary" />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {displayPages.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">No connected pages found.</p>
        )}
      </motion.div>

      {/* Footer Buttons */}
      <div className="flex gap-3 mt-8">
        <Button variant="outline" onClick={handlePrevious} className="h-12 px-6 rounded-xl border-gray-200">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>
        <Button onClick={handleContinue} className="flex-1 h-12 rounded-xl hover:opacity-90">
          Continue
          <DoubleArrow className="w-3 h-3 ml-2" />
        </Button>
      </div>
    </div>
  );
}
