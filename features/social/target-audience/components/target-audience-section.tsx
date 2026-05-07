"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Plus, Users } from "lucide-react";
import {
  useTargetAudiences,
  useDeleteTargetAudience,
} from "@/features/social/target-audience/hooks/use-target-audience";
import TargetAudienceCard from "@/features/social/target-audience/components/target-audience-card";
import TargetAudienceEmptyState from "@/features/social/target-audience/components/target-audience-empty-state";
import TargetAudienceFormModal from "@/features/social/target-audience/components/target-audience-form-modal";
import TargetAudienceDeleteDialog from "@/features/social/target-audience/components/target-audience-delete-dialog";
import type { TargetAudience } from "@/features/social/target-audience/types";

interface TargetAudienceSectionProps {
  mode?: "onboarding" | "settings";
  showHeader?: boolean;
}

export default function TargetAudienceSection({
  mode = "settings",
  showHeader = true,
}: TargetAudienceSectionProps) {
  // State management
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAudience, setEditingAudience] = useState<TargetAudience | null>(
    null
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingAudience, setDeletingAudience] =
    useState<TargetAudience | null>(null);

  // Data fetching
  const { data, isLoading } = useTargetAudiences(currentPage);
  const deleteMutation = useDeleteTargetAudience();

  const audiences = data?.items || [];
  const pagination = data?.pagination;

  // Handlers
  const handleAddNew = () => {
    setEditingAudience(null);
    setIsModalOpen(true);
  };

  const handleEdit = (audience: TargetAudience) => {
    setEditingAudience(audience);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingAudience(null);
  };

  const handleDelete = (audience: TargetAudience) => {
    setDeletingAudience(audience);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setDeletingAudience(null);
  };

  const handleConfirmDelete = async () => {
    if (deletingAudience) {
      try {
        await deleteMutation.mutateAsync(deletingAudience.targetAudienceId);
        handleCloseDeleteDialog();
      } catch (error) {
        console.error("Failed to delete audience:", error);
      }
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Loader2 className="h-8 w-8 sm:h-10 sm:w-10 animate-spin text-primary" />
        <p className="text-sm sm:text-base text-muted-foreground">
          Loading target audiences...
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Header */}
        {showHeader && mode === "onboarding" && (
          <div className="flex items-start justify-between gap-4 px-4 sm:px-6 md:px-12 pt-6 sm:pt-8 md:pt-12 pb-4 sm:pb-6 md:pb-8">
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-purple-50 dark:bg-purple-950/30 p-2 sm:p-3 rounded-xl">
                  <Users className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">
                    Target Audiences
                  </h2>
                  {audiences.length > 0 && (
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {pagination?.totalItems || audiences.length} audience
                      {audiences.length !== 1 ? "s" : ""} defined
                    </p>
                  )}
                </div>
              </div>
              {audiences.length === 0 && (
                <p className="text-sm sm:text-base text-muted-foreground">
                  Define who you're creating content for to help AI generate
                  relevant posts
                </p>
              )}
            </div>
            {audiences.length > 0 && (
              <Button onClick={handleAddNew} className="shrink-0">
                <Plus className="h-4 w-4" />
                Add More
              </Button>
            )}
          </div>
        )}

        {/* Content */}
        <div className={mode === "onboarding" ? "px-4 sm:px-6 md:px-12 pb-6 sm:pb-8 md:pb-10" : ""}>
          {audiences.length === 0 ? (
            <TargetAudienceEmptyState onAddClick={handleAddNew} />
          ) : (
            <>
              {mode === "settings" && (
                <div className="flex justify-end mb-4">
                  <Button onClick={handleAddNew} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Audience
                  </Button>
                </div>
              )}

              {/* Audience Cards Grid */}
              <div className="grid gap-4">
                {audiences.map((audience) => (
                  <TargetAudienceCard
                    key={audience.targetAudienceId}
                    audience={audience}
                    onEdit={() => handleEdit(audience)}
                    onDelete={() => handleDelete(audience)}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={pagination.currentPage === 1}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground px-4">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((p) =>
                        Math.min(pagination.totalPages, p + 1)
                      )
                    }
                    disabled={pagination.currentPage === pagination.totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      <TargetAudienceFormModal
        isOpen={isModalOpen}
        audience={editingAudience}
        onClose={handleCloseModal}
      />

      <TargetAudienceDeleteDialog
        isOpen={deleteDialogOpen}
        audienceSummary={deletingAudience?.personaSummary}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        isDeleting={deleteMutation.isPending}
      />
    </>
  );
}
