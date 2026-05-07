"use client";

import { BookOpen, Crosshair, Layers, Lightbulb, Package, StickyNote, Users } from "lucide-react";
import { motion } from "motion/react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { fadeInLeft, spring } from "@/lib/animations";
import { cn } from "@/lib/utils";

import { CATEGORY_LABELS, KnowledgeCategory } from "../types";

interface CategorySidebarProps {
  selectedCategory: KnowledgeCategory | null;
  onSelectCategory: (category: KnowledgeCategory | null) => void;
}

const categoryConfig: Record<KnowledgeCategory, { icon: React.ElementType; color: string }> = {
  [KnowledgeCategory.BrandGuideline]: {
    icon: BookOpen,
    color: "text-violet-500 dark:text-violet-400",
  },
  [KnowledgeCategory.ProductDescription]: {
    icon: Package,
    color: "text-blue-500 dark:text-blue-400",
  },
  [KnowledgeCategory.InternalNote]: {
    icon: StickyNote,
    color: "text-amber-500 dark:text-amber-400",
  },
  [KnowledgeCategory.CompetitorInfo]: {
    icon: Crosshair,
    color: "text-rose-500 dark:text-rose-400",
  },
  [KnowledgeCategory.TargetAudience]: {
    icon: Users,
    color: "text-emerald-500 dark:text-emerald-400",
  },
  [KnowledgeCategory.General]: {
    icon: Lightbulb,
    color: "text-orange-500 dark:text-orange-400",
  },
};

const allCategories = Object.values(KnowledgeCategory).filter(
  (v) => typeof v === "number" && v !== KnowledgeCategory.ProductDescription,
) as KnowledgeCategory[];

export function CategorySidebar({ selectedCategory, onSelectCategory }: CategorySidebarProps) {
  return (
    <div data-testid="category-sidebar" className="hidden lg:flex w-[220px] shrink-0 flex-col">
      <div className="flex items-center px-4 py-5 border-b border-black/5 dark:border-white/10">
        <h3 className="text-sm font-semibold tracking-tight">Categories</h3>
      </div>

      <ScrollArea className="flex-1 border-r border-black/5 dark:border-white/10">
        <div className="space-y-0.5 p-2">
          <motion.div {...fadeInLeft} transition={{ ...spring, delay: 0 }}>
            <button
              data-testid="category-all"
              onClick={() => onSelectCategory(null)}
              className={cn(
                "relative flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150 cursor-pointer",
                "hover:bg-black/5 dark:hover:bg-white/5",
                selectedCategory === null ? "font-medium" : "text-muted-foreground",
              )}
            >
              {selectedCategory === null && (
                <motion.div
                  layoutId="category-highlight"
                  className="absolute inset-0 rounded-lg bg-black/5 dark:bg-white/5 shadow-sm"
                  transition={spring}
                />
              )}
              <div
                className={cn(
                  "relative flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors",
                  selectedCategory === null
                    ? "bg-foreground/10 dark:bg-white/10"
                    : "bg-black/[0.03] dark:bg-white/[0.03]",
                )}
              >
                <Layers className="h-3.5 w-3.5" />
              </div>
              <span className="relative truncate">All Items</span>
            </button>
          </motion.div>

          {allCategories.map((category, i) => {
            const config = categoryConfig[category];
            const Icon = config.icon;
            const isSelected = selectedCategory === category;
            return (
              <motion.div key={category} {...fadeInLeft} transition={{ ...spring, delay: (i + 1) * 0.03 }}>
                <button
                  data-testid={`category-${category}`}
                  onClick={() => onSelectCategory(category)}
                  className={cn(
                    "relative flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150 cursor-pointer",
                    "hover:bg-black/5 dark:hover:bg-white/5",
                    isSelected ? "font-medium" : "text-muted-foreground",
                  )}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="category-highlight"
                      className="absolute inset-0 rounded-lg bg-black/5 dark:bg-white/5 shadow-sm"
                      transition={spring}
                    />
                  )}
                  <div
                    className={cn(
                      "relative flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors",
                      isSelected ? "bg-foreground/10 dark:bg-white/10" : "bg-black/[0.03] dark:bg-white/[0.03]",
                    )}
                  >
                    <Icon className={cn("h-3.5 w-3.5", isSelected ? config.color : "")} />
                  </div>
                  <span className="relative truncate">{CATEGORY_LABELS[category]}</span>
                </button>
              </motion.div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
