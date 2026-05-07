"use client";

import {
  AlertTriangle,
  ArrowLeft,
  CreditCard,
  RefreshCw,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { AnimatedGridPattern } from "@/components/magicui/animated-grid-pattern";
import { AnimatedShinyText } from "@/components/magicui/animated-shiny-text";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CreditPackage } from "@/features/billing/types/credit-package-types";
import { cn } from "@/lib/utils";

import { PackageCard } from "./package-card";
import { PackagesSkeleton } from "./packages-skeleton";

interface CreditPackagesViewProps {
  packages: CreditPackage[] | undefined;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
  balance: number;
  isCheckingOut: boolean;
  selectedId: number | null;
  selectedPkg: CreditPackage | null;
  featuredIndex: number;
  basePricePerCredit: number;
  onSelect: (pkg: CreditPackage) => void;
  onCheckout: (pkg: CreditPackage) => void;
}

export function CreditPackagesView({
  packages,
  isLoading,
  error,
  refetch,
  balance,
  isCheckingOut,
  selectedId,
  selectedPkg,
  featuredIndex,
  basePricePerCredit,
  onSelect,
  onCheckout,
}: CreditPackagesViewProps) {
  return (
    <div className="relative space-y-8" data-testid="credit-packages-container">
      <AnimatedGridPattern
        numSquares={30}
        maxOpacity={0.08}
        duration={5}
        className={cn(
          "absolute inset-0 -z-10 h-full w-full",
          "[mask-image:radial-gradient(600px_circle_at_center,white,transparent)]",
        )}
      />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-4"
      >
        <Link href="/billing" data-testid="back-to-billing">
          <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to Billing
          </Button>
        </Link>

        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              <AnimatedShinyText className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl" shimmerWidth={200}>
                Power Up Your{" "}
                <span className="bg-gradient-to-r from-foreground to-amber-700 bg-clip-text text-transparent dark:to-amber-400">
                  AI Credits
                </span>
              </AnimatedShinyText>
            </h1>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="text-muted-foreground mt-3 text-base"
          >
            Pick a credit package that fits your workflow and start creating.
          </motion.p>
          {selectedPkg && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border bg-background px-4 py-1.5 shadow-sm"
            >
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-sm">
                <span className="font-medium">{Math.floor(balance).toLocaleString()}</span>
                <span className="text-muted-foreground mx-1.5">→</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {Math.floor(balance + selectedPkg.baseCredits + selectedPkg.bonusCredits).toLocaleString()}
                </span>
                <span className="text-muted-foreground ml-1">credits after purchase</span>
              </span>
            </motion.div>
          )}
        </div>
      </motion.div>

      {isLoading && <PackagesSkeleton />}

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="flex items-center gap-3 p-4">
              <AlertTriangle className="text-destructive h-5 w-5 shrink-0" />
              <p className="text-destructive text-sm">Failed to load credit packages.</p>
              <Button variant="outline" size="sm" className="ml-auto shrink-0 gap-1.5" onClick={() => refetch()}>
                <RefreshCw className="h-3 w-3" />
                Retry
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {packages && packages.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-16 text-center">
          <CreditCard className="text-muted-foreground mx-auto h-12 w-12" />
          <h3 className="mt-4 text-lg font-semibold">No packages available</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Credit packages are not available at the moment. Please check back later.
          </p>
        </motion.div>
      )}

      {packages && packages.length > 0 && (
        <div
          className={cn(
            "grid gap-6",
            packages.length === 1 && "mx-auto max-w-md",
            packages.length === 2 && "mx-auto max-w-2xl sm:grid-cols-2",
            packages.length === 3 && "sm:grid-cols-2 lg:grid-cols-3",
            packages.length === 4 && "sm:grid-cols-2 lg:grid-cols-4",
            packages.length >= 5 && "sm:grid-cols-2 lg:grid-cols-3",
          )}
          data-testid="credit-packages-grid"
        >
          {packages.map((pkg, i) => (
            <PackageCard
              key={pkg.creditPackageId}
              pkg={pkg}
              index={i}
              isFeatured={i === featuredIndex}
              isCheckingOut={isCheckingOut}
              selectedId={selectedId}
              basePricePerCredit={basePricePerCredit}
              onSelect={onSelect}
              onCheckout={onCheckout}
            />
          ))}
        </div>
      )}

      {packages && packages.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center"
        >
          <p className="text-muted-foreground text-xs">
            Secure payment powered by Stripe. Credits are added instantly after payment.
          </p>
        </motion.div>
      )}
    </div>
  );
}
