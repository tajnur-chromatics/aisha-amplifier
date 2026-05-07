"use client";

import { Briefcase, Globe, Info, Tag } from "lucide-react";
import { motion } from "motion/react";
import { Brand } from "../types";

interface ExistingBrandInfoProps {
  brand: Brand;
}

export function ExistingBrandInfo({ brand }: ExistingBrandInfoProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="mb-8 relative overflow-hidden rounded-2xl border border-primary/20 bg-white/40 p-6 backdrop-blur-xl dark:bg-black/40 shadow-xl"
    >
      <div className="flex flex-col gap-6">
        {/* Header with Icon and Name */}
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Briefcase className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">{brand.name}</h2>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
              <Tag className="h-3.5 w-3.5" />
              {brand.categories || "Uncategorized"}
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {/* Website Info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground/70">
              <Globe className="h-4 w-4" />
              Website
            </div>
            <p className="text-sm text-primary font-medium truncate">
              {brand.websites ? (
                <a href={brand.websites} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {brand.websites}
                </a>
              ) : (
                <span className="text-muted-foreground font-normal">No website provided</span>
              )}
            </p>
          </div>

          {/* Description Snippet */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground/70">
              <Info className="h-4 w-4" />
              Description
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {brand.description || "No description provided."}
            </p>
          </div>
        </div>

        {/* Decorative background element */}
        <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary/5 blur-3xl" />
      </div>
    </motion.div>
  );
}
