"use client";

import { useState } from "react";

import { useBrandContext } from "@/context/brand-context";
import { cn } from "@/lib/utils";

import type { KnowledgeCategory } from "../types";
import { CategorySidebar } from "./category-sidebar";
import { KnowledgeItemsTable } from "./knowledge-items-table";
import { NewKnowledgeButton } from "./new-knowledge-button";

interface KnowledgeBankContainerProps {
  embedded?: boolean;
}

export function KnowledgeBankContainer({ embedded = false }: KnowledgeBankContainerProps) {
  const { brandIdFromUrl } = useBrandContext();
  const brandId = brandIdFromUrl ?? 0;
  const [selectedCategory, setSelectedCategory] = useState<KnowledgeCategory | null>(null);

  if (!brandId) return null;

  return (
    <div
      data-testid="knowledge-bank-container"
      className={cn("flex flex-col gap-3", !embedded && "min-h-[calc(100vh-7rem)]")}
    >
      {/* Page header - hidden when embedded as a tab */}
      {!embedded ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Knowledge Bank</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Manage knowledge sources for AI-powered content generation
            </p>
          </div>
          <NewKnowledgeButton />
        </div>
      ) : (
        <div className="flex justify-end">
          <NewKnowledgeButton />
        </div>
      )}

      {/* Two-panel layout */}
      <div className="flex-1 flex overflow-hidden rounded-xl bg-white/60 dark:bg-white/10">
        <CategorySidebar selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} />
        <KnowledgeItemsTable brandId={brandId} selectedCategory={selectedCategory} />
      </div>
    </div>
  );
}
