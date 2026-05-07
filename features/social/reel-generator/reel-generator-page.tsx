"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CustomReelGeneratorGrid } from "./components/custom-reel-generator-grid";
import { DeleteConfirmDialog } from "./components/delete-confirm-dialog";
import { useCustomReelGenerators, useDeleteCustomReelGenerator } from "./hooks/use-custom-reel-generator";

export default function ReelGeneratorPage() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteReelTopic, setDeleteReelTopic] = useState<string>("");

  const { data, isLoading } = useCustomReelGenerators({
    PageNumber: currentPage,
    PageSize: 9,
  });

  const deleteMutation = useDeleteCustomReelGenerator();

  const handleCreate = () => {
    router.push("/reel-generator/create");
  };

  const handleView = (id: number) => {
    router.push(`/reel-generator/${id}`);
  };

  const handleEdit = (id: number) => {
    router.push(`/reel-generator/${id}/edit`);
  };

  const handleDeleteClick = (id: number) => {
    const reel = data?.data.find((r) => r.customReelGeneratorId === id);
    setDeleteId(id);
    setDeleteReelTopic(reel?.topic || "");
  };

  const handleDeleteConfirm = async () => {
    if (deleteId) {
      await deleteMutation.mutateAsync(deleteId);
      setDeleteId(null);
      setDeleteReelTopic("");
    }
  };

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Reel Generator</h1>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Generate Custom Reel
        </Button>
      </div>

      <CustomReelGeneratorGrid
        reels={data?.data || []}
        pagination={data?.pagination || { currentPage: 1, itemsPerPage: 9, totalItems: 0, totalPages: 1 }}
        onPageChange={setCurrentPage}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
        isLoading={isLoading}
      />

      <DeleteConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteId(null);
            setDeleteReelTopic("");
          }
        }}
        onConfirm={handleDeleteConfirm}
        reelTopic={deleteReelTopic}
      />
    </div>
  );
}
