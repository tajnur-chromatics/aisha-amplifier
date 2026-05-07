"use client";

import { CheckCircle2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";

import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { PageDataPlatform } from "@/features/social/collected-posts/services/collected-posts.service";

interface PageConnectedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: number | null | undefined;
  userPageTokenId: number | null | undefined;
  platform: PageDataPlatform | null | undefined;
  pageName?: string | null;
  profilePictureUrl?: string | null;
}

const platformIcon: Record<PageDataPlatform, typeof FacebookLogo> = {
  facebook: FacebookLogo,
  instagram: InstagramLogo,
  tiktok: TikTokLogo,
};

const platformConfig: Record<
  PageDataPlatform,
  { gradient: string; glow: string; fallbackBg: string; bodyText: string }
> = {
  instagram: {
    gradient: "from-purple-600 via-pink-500 to-orange-400",
    glow: "rgba(236,72,153,0.4)",
    fallbackBg: "bg-gradient-to-br from-purple-500 to-pink-500",
    bodyText: "Go to Brand DNA to collect posts from this account and retrain your brand to incorporate its style.",
  },
  facebook: {
    gradient: "from-blue-600 via-blue-500 to-indigo-500",
    glow: "rgba(59,130,246,0.4)",
    fallbackBg: "bg-[#1877F2]",
    bodyText: "Go to Brand DNA to collect posts from this page and retrain your brand to incorporate its style.",
  },
  tiktok: {
    gradient: "from-zinc-800 via-zinc-700 to-zinc-600",
    glow: "rgba(161,161,170,0.3)",
    fallbackBg: "bg-zinc-900",
    bodyText: "Go to Brand DNA to collect videos from this account and retrain your brand to incorporate its style.",
  },
};

const ORB_COUNT = 5;
const orbs = Array.from({ length: ORB_COUNT }, (_, i) => i);

export function PageConnectedDialog({
  open,
  onOpenChange,
  brandId,
  userPageTokenId,
  platform,
  pageName,
  profilePictureUrl,
}: PageConnectedDialogProps) {
  const router = useRouter();

  const canNavigate = !!brandId && !!platform;
  const Icon = platform ? platformIcon[platform] : CheckCircle2;
  const config = platform ? platformConfig[platform] : null;

  const gradient = config?.gradient ?? "from-primary/80 via-primary to-primary/60";
  const glowColor = config?.glow ?? "rgba(239,68,68,0.35)";
  const fallbackBg = config?.fallbackBg ?? "bg-primary";
  const bodyText = config?.bodyText ?? "Go to Brand DNA to retrain your brand.";

  const handleGoToBrandDna = () => {
    if (!canNavigate) return;
    const params = new URLSearchParams({ tab: "collected-posts", platform: platform! });
    if (userPageTokenId) params.set("pageTokenId", String(userPageTokenId));
    onOpenChange(false);
    router.push(`/brands/${brandId}/brand-dna?${params.toString()}`);
  };

  const nameFallback = pageName?.replace(/^@/, "").charAt(0).toUpperCase() ?? "?";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[420px] p-0 overflow-hidden border-0 bg-transparent shadow-none [&>button]:hidden"
        data-testid="page-connected-dialog"
      >
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="relative rounded-[28px] overflow-hidden bg-white dark:bg-zinc-950 border border-black/5 dark:border-white/10 shadow-2xl"
            >
              {/* Hero gradient */}
              <div className={`relative h-36 bg-gradient-to-br ${gradient} overflow-hidden`}>
                {/* Ambient glow */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: `radial-gradient(ellipse 70% 60% at 50% 70%, ${glowColor} 0%, transparent 75%)`,
                  }}
                />

                {/* Animated orbs */}
                {orbs.map((i) => (
                  <motion.div
                    key={i}
                    className="absolute rounded-full bg-white/10 blur-xl"
                    style={{
                      width: 28 + i * 16,
                      height: 28 + i * 16,
                      left: `${8 + i * 16}%`,
                      top: `${5 + (i % 3) * 25}%`,
                    }}
                    animate={{
                      y: [0, -10 - i * 3, 0],
                      opacity: [0.25, 0.5, 0.25],
                    }}
                    transition={{
                      duration: 3.5 + i * 0.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: i * 0.3,
                    }}
                  />
                ))}

                {/* Grid texture */}
                <div
                  className="absolute inset-0 opacity-[0.06] pointer-events-none"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
                    backgroundSize: "28px 28px",
                  }}
                />
              </div>

              {/* Avatar sits at the seam - outside the hero so it's not clipped */}
              <div className="relative flex justify-center -mt-8 z-10">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22, delay: 0.12 }}
                  className="relative"
                >
                  <Avatar className="w-16 h-16 ring-4 ring-white dark:ring-zinc-950 shadow-xl">
                    <AvatarImage src={profilePictureUrl ?? undefined} alt={pageName ?? "Account"} />
                    <AvatarFallback className={`${fallbackBg} text-white text-lg font-semibold`}>
                      {profilePictureUrl ? nameFallback : <Icon className="w-7 h-7 text-white" />}
                    </AvatarFallback>
                  </Avatar>

                  {/* Platform icon badge */}
                  {platform && profilePictureUrl && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 380, damping: 22, delay: 0.22 }}
                      className="absolute -bottom-1 -right-1 w-6 h-6 rounded-[7px] bg-white dark:bg-zinc-800 shadow-md border border-black/5 dark:border-white/10 flex items-center justify-center"
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </motion.div>
                  )}
                </motion.div>
              </div>

              {/* Connected badge */}
              <div className="flex justify-center mt-3">
                <motion.span
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 340, damping: 24, delay: 0.22 }}
                  className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border bg-background text-foreground border-border shadow-sm"
                >
                  <motion.span
                    className="w-1.5 h-1.5 rounded-full bg-emerald-500"
                    animate={{ scale: [1, 1.6, 1], opacity: [1, 0.5, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                  Connected
                </motion.span>
              </div>

              {/* Body */}
              <div className="px-7 pb-7 pt-3 space-y-5">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.36, ease: "easeOut" }}
                  className="space-y-1.5 text-center"
                >
                  <h2 className="text-[1.1rem] font-semibold tracking-tight text-foreground">
                    {pageName ? `${pageName} is connected` : "Account connected"}
                  </h2>
                  <p className="text-[13px] text-muted-foreground leading-relaxed">{bodyText}</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.36, ease: "easeOut" }}
                  className="flex flex-col gap-2"
                >
                  <Button
                    onClick={handleGoToBrandDna}
                    disabled={!canNavigate}
                    className="w-full h-11 rounded-xl text-sm font-semibold shadow-sm"
                    data-testid="page-connected-go-to-brand-dna"
                  >
                    Go to Brand DNA
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => onOpenChange(false)}
                    className="w-full h-10 rounded-xl text-sm text-muted-foreground hover:text-foreground"
                    data-testid="page-connected-later"
                  >
                    Maybe later
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
