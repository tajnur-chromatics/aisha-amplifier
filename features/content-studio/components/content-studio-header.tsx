"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import SparkleCluster from "@/assets/icons/sparkle-cluster";
import { Button } from "@/components/ui/button";
import { useBrandContext } from "@/context/brand-context";
import { AiPlanningSidebar } from "./ai-planning-sidebar";
import { CreateContentModal } from "./create-content-modal";
import { GenerateWithAiModal } from "./generate-with-ai-modal";

export function ContentStudioHeader() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [generateAiOpen, setGenerateAiOpen] = useState(false);
  const [planningSidebarOpen, setPlanningSidebarOpen] = useState(false);

  const { selectedBrand } = useBrandContext();
  const brandId = selectedBrand?.brandId;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold text-[#20263a] dark:text-white/80">Content Studio</h1>
      <div className="flex items-center gap-2">
        {brandId && (
          <Button
            variant="outline"
            className="h-11 rounded-xl gap-2 text-muted-foreground hover:text-foreground"
            onClick={() => setPlanningSidebarOpen(true)}
            data-testid="ai-planning-button"
          >
            <SparkleCluster className="size-4" />
            <span className="hidden sm:inline">Advance AI Content Plan</span>
            <span className="sm:hidden">AI Plan</span>
          </Button>
        )}
        <Button variant="secondary" className="h-11 rounded-xl gap-2 mr-2" onClick={() => setCreateModalOpen(true)}>
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Create Content</span>
          <span className="sm:hidden">Create</span>
        </Button>
      </div>

      <CreateContentModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
      <GenerateWithAiModal open={generateAiOpen} onOpenChange={setGenerateAiOpen} />
      {brandId && (
        <AiPlanningSidebar open={planningSidebarOpen} onOpenChange={setPlanningSidebarOpen} brandId={brandId} />
      )}
    </div>
  );
}
