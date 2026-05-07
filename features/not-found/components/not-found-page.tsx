"use client";

import { ArrowLeft, Home } from "lucide-react";
import { type Easing, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AishaLogoLong from "@/assets/logos/aisha-logo-long";
import { AnimatedGridPattern } from "@/components/magicui/animated-grid-pattern";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/constants/brand";
import { spring } from "@/lib/animations";
import { cn } from "@/lib/utils";

function useSmartBack() {
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    // Check if referrer is same origin - meaning user navigated from within the app
    try {
      if (document.referrer) {
        const referrerUrl = new URL(document.referrer);
        const currentUrl = new URL(window.location.href);
        setCanGoBack(referrerUrl.origin === currentUrl.origin);
      }
    } catch {
      setCanGoBack(false);
    }
  }, []);

  const goBack = useCallback(() => {
    if (canGoBack) {
      window.history.back();
    } else {
      window.location.href = "/";
    }
  }, [canGoBack]);

  return { canGoBack, goBack };
}

const floatingAnimation = {
  y: [0, -8, 0],
  transition: {
    duration: 4,
    repeat: Infinity,
    ease: "easeInOut" as Easing,
  },
};

export function NotFoundPage() {
  const { canGoBack, goBack } = useSmartBack();

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4"
      data-testid="not-found-page"
    >
      {/* Animated grid background */}
      <AnimatedGridPattern
        numSquares={40}
        maxOpacity={0.15}
        duration={3}
        className={cn(
          "absolute inset-0 h-full w-full",
          "[mask-image:radial-gradient(600px_circle_at_center,white,transparent)]",
        )}
      />

      {/* Gradient orbs for ambient lighting */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/15 blur-[120px]"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-primary/10 blur-[120px]"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Logo */}
        <BlurFade delay={0}>
          <Link
            href="/"
            className="mb-10 inline-block transition-opacity hover:opacity-80"
            data-testid="not-found-logo"
          >
            <AishaLogoLong className="h-10 fill-foreground" />
          </Link>
        </BlurFade>

        {/* 404 number */}
        <BlurFade delay={0.1}>
          <motion.div animate={floatingAnimation}>
            <h1
              className="select-none text-[10rem] font-black leading-none tracking-tighter sm:text-[14rem]"
              data-testid="not-found-title"
            >
              <span className="bg-gradient-to-br from-primary via-primary/70 to-primary/40 bg-clip-text text-transparent">
                4
              </span>
              <span className="bg-gradient-to-b from-foreground/80 to-foreground/30 bg-clip-text text-transparent">
                0
              </span>
              <span className="bg-gradient-to-bl from-primary via-primary/70 to-primary/40 bg-clip-text text-transparent">
                4
              </span>
            </h1>
          </motion.div>
        </BlurFade>

        {/* Card with message */}
        <BlurFade delay={0.2}>
          <div className="relative mt-2 rounded-2xl border border-border/50 bg-card/80 px-8 py-6 shadow-lg backdrop-blur-xl sm:px-12 sm:py-8">
            <BorderBeam
              size={80}
              duration={8}
              colorFrom="oklch(0.6368 0.2078 25.33)"
              colorTo="oklch(0.6368 0.1 25.33)"
              borderWidth={1.5}
            />

            <h2 className="text-xl font-semibold text-foreground sm:text-2xl" data-testid="not-found-heading">
              Page not found
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground sm:text-base">
              The page you are looking for does not exist or has been moved. Let&#39;s get you back on track.
            </p>

            {/* Action buttons */}
            <motion.div
              className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...spring, delay: 0.5 }}
            >
              <Button
                onClick={goBack}
                variant="default"
                size="lg"
                className="w-full sm:w-auto"
                data-testid="not-found-go-back"
              >
                <ArrowLeft className="size-4" />
                {canGoBack ? "Go back" : "Go home"}
              </Button>

              {canGoBack && (
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                  data-testid="not-found-go-home"
                >
                  <Link href="/">
                    <Home className="size-4" />
                    {BRAND.name} Home
                  </Link>
                </Button>
              )}
            </motion.div>
          </div>
        </BlurFade>
      </div>
    </div>
  );
}
