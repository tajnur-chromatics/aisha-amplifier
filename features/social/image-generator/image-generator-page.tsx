"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CustomImageGeneratorGrid } from "./components/custom-image-generator-grid";
import { DeleteConfirmDialog } from "./components/delete-confirm-dialog";
import {
  useCustomImageGenerators,
  useDeleteCustomImageGenerator,
  useCustomImageGeneratorById,
} from "./hooks/use-custom-image-generator";

export default function ImageGeneratorPage() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Queries
  const { data: imagesData, isLoading } = useCustomImageGenerators({
    pageNumber: currentPage,
    pageSize: 9,
  });

  const { data: selectedImage } = useCustomImageGeneratorById(selectedId || 0);

  // Mutations
  const deleteMutation = useDeleteCustomImageGenerator();

  // Handlers
  const handleCreate = () => {
    router.push("/image-generator/create");
  };

  const handleView = (id: number) => {
    router.push(`/image-generator/${id}`);
  };

  const handleEdit = (id: number) => {
    router.push(`/image-generator/${id}/edit`);
  };

  const handleDeleteClick = (id: number) => {
    setSelectedId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (selectedId) {
      await deleteMutation.mutateAsync(selectedId);
      setDeleteDialogOpen(false);
      setSelectedId(null);
    }
  };

  const images = imagesData?.data || [];
  const pagination = imagesData?.pagination || {
    currentPage: 1,
    itemsPerPage: 9,
    totalItems: 0,
    totalPages: 1,
  };

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Generated Images</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage your customized generated images
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Generate Custom Image
        </Button>
      </div>

      {/* Grid */}
      <CustomImageGeneratorGrid
        images={images}
        pagination={pagination}
        isLoading={isLoading}
        onPageChange={setCurrentPage}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        imageSubject={selectedImage?.mainSubject}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
