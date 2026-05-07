"use client";

import { FileX, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BorderBeam } from "@/components/magicui/border-beam";
import { ROLES } from "@/constants/auth";
import { useAuth } from "@/context/auth/auth-context";
import { useBrandContext } from "@/context/brand-context";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import { useDataCollectionStatus } from "@/features/brand/hooks/use-data-collection-status";
import { cn } from "@/lib/utils";

const easePremium: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Dismissible banner shown when pages are connected but no posts
 * have been collected yet. Warns that AI may generate off-brand content
 * and guides the user to update their Knowledge Bank.
 */
export function BrandSetupWarningBanner() {
  const { user } = useAuth();
  const { selectedBrand } = useBrandContext();
  const brandId = selectedBrand?.brandId;
  const [dismissed, setDismissed] = useState(false);

  const { data: connectedPagesData, isLoading: isLoadingPages } = useConnectedPages(brandId);
  const { data: collectionStatus, isLoading: isLoadingCollection } = useDataCollectionStatus(brandId);
  const showBanner = useMemo(() => {
    if (!connectedPagesData || isLoadingCollection) return false;

    const hasConnectedPages = connectedPagesData.some(
      (token) => token.connectedPages && token.connectedPages.length > 0,
    );
    if (!hasConnectedPages) return false;

    if (collectionStatus && collectionStatus.length > 0) {
      // Show banner when any page has not completed data collection
      return collectionStatus.some((s) => !s.isDataCollectionDone);
    }

    return false;
  }, [connectedPagesData, collectionStatus, isLoadingCollection]);

  if (user?.role === ROLES.Admin) return null;
  if (dismissed || !brandId || isLoadingPages || !showBanner) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.98 }}
        transition={{ duration: 0.5, ease: easePremium }}
        className="relative rounded-2xl overflow-hidden"
        data-testid="no-posts-warning-banner"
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

        <div className="relative z-10 p-5 pr-10">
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
              <FileX className={cn("h-4.5 w-4.5 text-primary")} />
            </motion.div>
            <span className="text-sm font-semibold text-foreground">No posts collected yet</span>
          </motion.div>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4, ease: easePremium }}
            className="text-xs text-muted-foreground mb-4"
          >
            We haven&apos;t collected any posts from your pages yet. Without post data, AI may generate content that
            doesn&apos;t match your brand voice. Update your Brand DNA to get started.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4, ease: easePremium }}
          >
            <Link href={`/brands/${brandId}/settings?step=3&ref=update_brand_dna`} data-testid="no-posts-warning-cta">
              <motion.span
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-white hover:bg-primary/90 transition-colors"
              >
                <FileX className="h-3 w-3" />
                Update Brand DNA
              </motion.span>
            </Link>
          </motion.div>
        </div>

        {/* Dismiss button */}
        <motion.button
          type="button"
          aria-label="Dismiss"
          onClick={() => setDismissed(true)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="absolute top-3.5 right-3.5 z-20 text-muted-foreground hover:text-foreground transition-colors"
          data-testid="no-posts-warning-dismiss"
        >
          <X className="h-4 w-4" />
        </motion.button>
      </motion.div>
    </AnimatePresence>
  );
}
