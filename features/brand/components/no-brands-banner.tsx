"use client";

import { Building2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BorderBeam } from "@/components/magicui/border-beam";
import { ROLES } from "@/constants/auth";
import { useAuth } from "@/context/auth/auth-context";
import { useBrands } from "@/features/brand/hooks/use-brands";
import { cn } from "@/lib/utils";

const easePremium: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Non-dismissible banner shown when user has zero brands.
 * Prompts them to create a brand via the new-brand flow.
 */
export function NoBrandsBanner() {
  const { user } = useAuth();
  const { data: brands, isFetching, isSuccess } = useBrands({ PageNumber: 1, PageSize: 1 });
  const pathName = usePathname();
  const isCreatingNewBrand = pathName?.startsWith("/new-brand");

  if (isCreatingNewBrand) return null;
  // Only show when query is fully settled with confirmed empty result - avoids flash on stale cache
  if (!isSuccess || isFetching || !brands || brands.length > 0) return null;

  if (user?.role === ROLES.Admin) return null;
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.98 }}
        transition={{ duration: 0.5, ease: easePremium }}
        className="sticky top-16 sm:top-19 z-20 relative overflow-hidden bg-background"
        data-testid="no-brands-banner"
      >
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-primary/3 dark:from-primary/10 dark:via-background dark:to-primary/5" />

        <BorderBeam
          size={100}
          duration={6}
          colorFrom="hsl(var(--primary) / 0.6)"
          colorTo="hsl(var(--primary) / 0.1)"
          borderWidth={1.5}
        />

        {/* Ambient glow */}
        <motion.div
          animate={{ opacity: [0.2, 0.45, 0.2] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-16 -right-16 w-32 h-32 bg-primary/8 rounded-full blur-3xl pointer-events-none"
        />

        <div className="relative z-10 p-5">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4, ease: easePremium }}
            className="flex items-center gap-2 mb-2"
          >
            <motion.div
              animate={{ rotate: [0, 6, -6, 0] }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Building2 className={cn("h-4.5 w-4.5 text-primary")} />
            </motion.div>
            <span className="text-sm font-semibold text-foreground">No brands found</span>
          </motion.div>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4, ease: easePremium }}
            className="text-xs text-muted-foreground mb-4"
          >
            You don&apos;t have any brands yet. Create a brand to start managing your social media content.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4, ease: easePremium }}
          >
            <Link href="/new-brand/brand" data-testid="no-brands-banner-cta">
              <motion.span
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-white hover:bg-primary/90 transition-colors"
              >
                <Building2 className="h-3 w-3" />
                Create Brand
              </motion.span>
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
