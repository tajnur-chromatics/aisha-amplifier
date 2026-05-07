"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CustomPostGeneratorGrid } from "./components/custom-post-generator-grid";
import { DeleteConfirmDialog } from "./components/delete-confirm-dialog";
import {
  useCustomPostGenerators,
  useDeleteCustomPostGenerator,
  useCustomPostGeneratorById,
} from "./hooks/use-custom-post-generator";

export default function CustomPostGeneratorPage() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Queries
  const { data: postsData, isLoading } = useCustomPostGenerators({
    pageNumber: currentPage,
    pageSize: 9,
  });

  const { data: selectedPost } = useCustomPostGeneratorById(selectedId || 0);

  // Mutations
  const deleteMutation = useDeleteCustomPostGenerator();

  // Handlers
  const handleCreate = () => {
    router.push("/custom-post-generator/create");
  };

  const handleView = (id: number) => {
    router.push(`/custom-post-generator/${id}`);
  };

  const handleEdit = (id: number) => {
    router.push(`/custom-post-generator/${id}/edit`);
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

  const posts = postsData?.data || [];
  const pagination = postsData?.pagination || {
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
          <h1 className="text-3xl font-bold">Custom Generated Posts</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage your posts in a customized way.
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Generate Custom Post
        </Button>
      </div>

      {/* Grid */}
      <CustomPostGeneratorGrid
        posts={posts}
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
        postTopic={selectedPost?.topic}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
