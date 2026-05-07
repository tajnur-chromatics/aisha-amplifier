"use client";

import { ArrowRight, CreditCard, PartyPopper, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import posthog from "posthog-js";
import { useEffect, useState } from "react";
import { AnimatedGridPattern } from "@/components/magicui/animated-grid-pattern";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserCredit } from "@/features/billing/hooks/use-user-credit";
import { cn } from "@/lib/utils";

function ConfettiDot({ delay, x, color }: { delay: number; x: number; color: string }) {
  return (
    <motion.div
      className="pointer-events-none absolute top-0 h-2 w-2 rounded-full"
      style={{ left: `${x}%`, backgroundColor: color }}
      initial={{ y: -20, opacity: 1, scale: 1 }}
      animate={{
        y: [0, -80, 200],
        opacity: [1, 1, 0],
        scale: [1, 1.2, 0.6],
        x: [0, (Math.random() - 0.5) * 100],
        rotate: [0, Math.random() * 360],
      }}
      transition={{
        duration: 2,
        delay,
        ease: "easeOut",
      }}
    />
  );
}

const CONFETTI_COLORS = ["#7c3aed", "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6"];

export function PaymentSuccess() {
  const { balance, isLoading: isBalanceLoading, refetch } = useUserCredit();
  const [confettiDots] = useState(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      delay: Math.random() * 0.8,
      x: Math.random() * 100,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    })),
  );

  // Refetch credit balance on mount to reflect the new purchase
  useEffect(() => {
    refetch();
    posthog.capture("payment_succeeded");
  }, [refetch]);

  return (
    <div
      className="relative flex min-h-[80vh] items-center justify-center overflow-hidden"
      data-testid="payment-success"
    >
      {/* Background grid */}
      <AnimatedGridPattern
        numSquares={40}
        maxOpacity={0.15}
        duration={5}
        className={cn(
          "absolute inset-0 h-full w-full",
          "[mask-image:radial-gradient(500px_circle_at_center,white,transparent)]",
        )}
      />

      <div className="relative z-10 mx-auto w-full max-w-lg px-4">
        {/* Confetti burst */}
        <div className="pointer-events-none absolute inset-0">
          {confettiDots.map((dot) => (
            <ConfettiDot key={dot.id} delay={dot.delay} x={dot.x} color={dot.color} />
          ))}
        </div>

        <BlurFade delay={0.1} direction="up">
          <Card className="relative overflow-hidden border-2 border-primary/30 shadow-2xl shadow-primary/10 dark:bg-black/40">
            <BorderBeam
              size={200}
              duration={6}
              colorFrom="hsl(var(--primary))"
              colorTo="hsl(var(--primary) / 0.3)"
              borderWidth={2}
            />

            {/* Top gradient accent */}
            <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-transparent via-primary to-transparent" />

            <CardContent className="relative flex flex-col items-center p-10 text-center">
              {/* Animated check icon */}
              <BlurFade delay={0.2}>
                <motion.div
                  className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-linear-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/25"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 200,
                    damping: 15,
                    delay: 0.3,
                  }}
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 20,
                      delay: 0.5,
                    }}
                  >
                    <PartyPopper className="h-10 w-10 text-white" />
                  </motion.div>
                </motion.div>
              </BlurFade>

              {/* Title */}
              <BlurFade delay={0.35}>
                <h1 className="mb-2 text-3xl font-extrabold tracking-tight">Payment Successful!</h1>
              </BlurFade>

              <BlurFade delay={0.45}>
                <p className="mb-8 max-w-sm text-base text-muted-foreground dark:text-gray-300">
                  Your credits have been added to your account. Start creating amazing content with your AI-powered
                  tools.
                </p>
              </BlurFade>

              {/* Credit balance card */}
              <BlurFade delay={0.55} className="mb-8 w-full">
                <div className="rounded-xl border border-primary/20 bg-linear-to-br from-primary/10 via-primary/5 to-primary/10 p-5 dark:border-primary/30 dark:from-primary/15 dark:via-primary/10 dark:to-primary/15">
                  <div className="flex items-center justify-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 dark:bg-primary/25">
                      <Sparkles className="h-5 w-5 text-primary dark:text-emerald-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-medium uppercase tracking-wider text-primary/70 dark:text-emerald-300/80">
                        Updated Balance
                      </p>
                      {isBalanceLoading ? (
                        <Skeleton className="mt-1 h-8 w-32" />
                      ) : (
                        <motion.p
                          className="text-2xl font-bold text-primary dark:text-emerald-300"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.8 }}
                        >
                          {Math.floor(balance).toLocaleString()} credits
                        </motion.p>
                      )}
                    </div>
                  </div>
                </div>
              </BlurFade>

              {/* Action buttons */}
              <BlurFade delay={0.65} className="flex w-full flex-col gap-3 sm:flex-row">
                <Link href="/billing" className="flex-1">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full gap-2 rounded-xl font-semibold"
                    data-testid="back-to-billing-btn"
                  >
                    <CreditCard className="h-4 w-4" />
                    View Billing
                  </Button>
                </Link>
                <Link href="/dashboard" className="flex-1">
                  <Button size="lg" className="w-full gap-2 rounded-xl font-semibold" data-testid="go-to-dashboard-btn">
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </BlurFade>
            </CardContent>
          </Card>
        </BlurFade>
      </div>
    </div>
  );
}
