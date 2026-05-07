"use client";

import { ArrowLeft, HelpCircle, RefreshCw, XCircle } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { AnimatedGridPattern } from "@/components/magicui/animated-grid-pattern";
import { BlurFade } from "@/components/magicui/blur-fade";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function PaymentCancel() {
  return (
    <div
      className="relative flex min-h-[80vh] items-center justify-center overflow-hidden"
      data-testid="payment-cancel"
    >
      {/* Background grid */}
      <AnimatedGridPattern
        numSquares={30}
        maxOpacity={0.1}
        duration={5}
        className={cn(
          "absolute inset-0 h-full w-full",
          "[mask-image:radial-gradient(500px_circle_at_center,white,transparent)]",
        )}
      />

      <div className="relative z-10 mx-auto w-full max-w-lg px-4">
        <BlurFade delay={0.1} direction="up">
          <Card className="relative overflow-hidden border-2 border-orange-300/30 shadow-2xl shadow-orange-500/5 dark:border-orange-500/20">
            {/* Top gradient accent */}
            <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-transparent via-orange-500 to-transparent" />

            <CardContent className="relative flex flex-col items-center p-10 text-center">
              {/* Animated X icon */}
              <BlurFade delay={0.2}>
                <motion.div
                  className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-linear-to-br from-orange-500 to-amber-500 shadow-lg shadow-orange-500/25"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.3 }}
                >
                  <motion.div
                    initial={{ scale: 0, rotate: 90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.5 }}
                  >
                    <XCircle className="h-10 w-10 text-white" />
                  </motion.div>
                </motion.div>
              </BlurFade>

              {/* Title */}
              <BlurFade delay={0.35}>
                <h1 className="mb-2 text-3xl font-extrabold tracking-tight">Payment Cancelled</h1>
              </BlurFade>

              <BlurFade delay={0.45}>
                <p className="text-muted-foreground mb-8 max-w-sm text-base">
                  Your payment was not completed. No charges were made to your account. You can try again whenever
                  you're ready.
                </p>
              </BlurFade>

              {/* Info box */}
              <BlurFade delay={0.55} className="mb-8 w-full">
                <div className="rounded-xl border border-orange-300/40 bg-orange-500/10 p-5 dark:border-orange-400/30 dark:bg-orange-500/15">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 dark:bg-orange-500/25">
                      <HelpCircle className="h-5 w-5 text-orange-600 dark:text-orange-300" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-semibold text-orange-700 dark:text-orange-200">Need help?</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-orange-800/70 dark:text-orange-100/70">
                        If you experienced an issue during checkout or have questions about our credit packages, please
                        reach out to our support team.
                      </p>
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
                    <ArrowLeft className="h-4 w-4" />
                    Back to Billing
                  </Button>
                </Link>
                <Link href="/billing/credit-packages" className="flex-1">
                  <Button size="lg" className="w-full gap-2 rounded-xl font-semibold" data-testid="try-again-btn">
                    <RefreshCw className="h-4 w-4" />
                    Try Again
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
