"use client";

import { ArrowRight, Check, Crown, Gift, Loader2, Rocket, Sparkles, Zap } from "lucide-react";
import { motion } from "motion/react";
import posthog from "posthog-js";
import { MagicCard } from "@/components/magicui/magic-card";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { Button } from "@/components/ui/button";
import { ShineBorder } from "@/components/ui/shine-border";
import { CreditPackage } from "@/features/billing/types/credit-package-types";
import { cn } from "@/lib/utils";

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay: i * 0.12, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const PACKAGE_ICONS = [Zap, Sparkles, Rocket, Crown] as const;

function getPackageIcon(index: number) {
  return PACKAGE_ICONS[index % PACKAGE_ICONS.length];
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

interface PackageCardProps {
  pkg: CreditPackage;
  index: number;
  isFeatured: boolean;
  isCheckingOut: boolean;
  selectedId: number | null;
  basePricePerCredit: number;
  onSelect: (pkg: CreditPackage) => void;
  onCheckout: (pkg: CreditPackage) => void;
}

export function PackageCard({
  pkg,
  index,
  isFeatured,
  isCheckingOut,
  selectedId,
  basePricePerCredit,
  onSelect,
  onCheckout,
}: PackageCardProps) {
  const Icon = getPackageIcon(index);
  const totalCredits = pkg.baseCredits + pkg.bonusCredits;
  const pricePerCredit = totalCredits > 0 ? pkg.priceUsd / totalCredits : 0;
  const savingsPercent =
    basePricePerCredit > 0 && pricePerCredit < basePricePerCredit
      ? Math.round(((basePricePerCredit - pricePerCredit) / basePricePerCredit) * 100)
      : 0;
  const isSelected = selectedId === pkg.creditPackageId;
  const isLoading = isCheckingOut && isSelected;

  const handleCheckout = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCheckingOut) return;
    posthog.capture("credit_package_checkout_initiated", {
      package_id: pkg.creditPackageId,
      package_name: pkg.name,
      price_usd: pkg.priceUsd,
      total_credits: totalCredits,
      is_featured: isFeatured,
    });
    onCheckout(pkg);
  };

  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={cardVariants}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={cn("relative rounded-xl", isFeatured && "lg:z-10 lg:scale-105")}
    >
      {isSelected && <ShineBorder className="z-10" shineColor={["#9E7AFF", "#FE8BBB"]} borderWidth={2} duration={10} />}
      <MagicCard
        className={cn(
          "h-full cursor-pointer overflow-hidden rounded-xl transition-all duration-300",
          isSelected ? "shadow-xl shadow-primary/15 dark:shadow-primary/10" : "ring-1 ring-slate-300 dark:ring-border",
        )}
        gradientSize={250}
        gradientColor="hsl(var(--muted))"
        gradientOpacity={0.8}
      >
        <div
          className="relative h-full"
          onClick={() => !isCheckingOut && onSelect(pkg)}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !isCheckingOut) {
              e.preventDefault();
              onSelect(pkg);
            }
          }}
          role="button"
          tabIndex={0}
          data-testid={`credit-package-card-${pkg.creditPackageId}`}
        >
          {isFeatured && (
            <div className="absolute right-0 top-0 z-10 rounded-bl-xl rounded-tr-xl bg-gradient-to-r from-primary to-primary/80 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-wide text-white">
              Most popular
            </div>
          )}

          <div className="relative flex h-full flex-col p-8">
            {/* Header */}
            <div className="mb-8 space-y-4">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl shadow-md",
                    isFeatured
                      ? "bg-primary text-white"
                      : isSelected
                        ? "bg-primary/15 text-primary dark:bg-primary/25"
                        : "bg-linear-to-br from-slate-600 to-slate-700 text-white dark:from-slate-400 dark:to-slate-500",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold">{pkg.name}</h3>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight">{formatUsd(pkg.priceUsd)}</span>
                {savingsPercent > 0 && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
                  >
                    Save {savingsPercent}%
                  </motion.span>
                )}
              </div>

              {pkg.description && <p className="text-muted-foreground text-sm leading-relaxed">{pkg.description}</p>}
            </div>

            {/* Credits breakdown */}
            <div className="mb-10 flex-1 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15">
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                </div>
                <span className="text-sm">
                  <NumberTicker
                    value={pkg.baseCredits}
                    decimalPlaces={0}
                    damping={40}
                    stiffness={200}
                    className="font-semibold"
                  />{" "}
                  base credits
                </span>
              </div>

              {pkg.bonusCredits > 0 && (
                <div className="flex items-center gap-2.5">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500/15">
                    <Gift className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                  </div>
                  <span className="text-sm">
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      +{pkg.bonusCredits.toLocaleString()}
                    </span>{" "}
                    bonus credits
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2.5">
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500/15">
                  <Sparkles className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="text-sm">
                  <span className="font-semibold">{totalCredits.toLocaleString()}</span> total credits
                </span>
              </div>
            </div>

            {/* CTA Button */}
            {isSelected ? (
              <Button
                className="w-full gap-2 font-bold shadow-lg shadow-primary/25"
                size="lg"
                disabled={isCheckingOut}
                onClick={handleCheckout}
                data-testid={`checkout-btn-${pkg.creditPackageId}`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Redirecting to checkout...
                  </>
                ) : (
                  <>
                    <Icon className="h-4 w-4" />
                    Buy {pkg.name}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            ) : (
              <Button
                variant="outline"
                size="lg"
                className="w-full gap-2 font-semibold"
                disabled={isCheckingOut}
                onClick={handleCheckout}
                data-testid={`checkout-btn-${pkg.creditPackageId}`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Redirecting to checkout...
                  </>
                ) : (
                  <>
                    <Icon className="h-4 w-4" />
                    Buy {pkg.name}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </MagicCard>
    </motion.div>
  );
}
