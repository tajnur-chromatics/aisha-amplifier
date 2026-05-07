"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Plus, ArrowRight, Users } from "lucide-react";
import {
  useTargetAudiences,
  useDeleteTargetAudience,
} from "@/features/social/target-audience/hooks/use-target-audience";
import TargetAudienceCard from "@/features/social/target-audience/components/target-audience-card";
import TargetAudienceEmptyState from "@/features/social/target-audience/components/target-audience-empty-state";
import TargetAudienceFormModal from "@/features/social/target-audience/components/target-audience-form-modal";
import TargetAudienceDeleteDialog from "@/features/social/target-audience/components/target-audience-delete-dialog";
import type { TargetAudience } from "@/features/social/target-audience/types";
import { useRouter } from "next/navigation";

interface DefineAudienceProps {
  onNext?: () => void;
}

export default function DefineAudience({ onNext }: DefineAudienceProps) {
  // State management
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAudience, setEditingAudience] = useState<TargetAudience | null>(
    null
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingAudience, setDeletingAudience] =
    useState<TargetAudience | null>(null);
  const router = useRouter();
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
      <Card className="w-full max-w-4xl mx-auto overflow-hidden border-0 shadow-xl">
        <div className="p-4 sm:p-6 md:p-12">
          <div className="flex flex-col items-center justify-center space-y-4 sm:space-y-6">
            <Loader2 className="h-8 w-8 sm:h-10 sm:w-10 animate-spin text-primary" />
            <p className="text-sm sm:text-base text-muted-foreground">
              Loading target audiences...
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto overflow-hidden border-0 shadow-xl">
      <div className="bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
        {/* Header */}
        <div className="px-4 sm:px-6 md:px-12 pt-6 sm:pt-8 md:pt-12 pb-4 sm:pb-6 md:pb-8">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-purple-50 dark:bg-purple-950/30 p-2 sm:p-3 rounded-xl">
                  <Users className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">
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
        </div>

        {/* Content */}
        <div className="px-4 sm:px-6 md:px-12 pb-6 sm:pb-8 md:pb-10">
          {audiences.length === 0 ? (
            <TargetAudienceEmptyState onAddClick={handleAddNew} />
          ) : (
            <>
              {/* Audience Cards Grid */}
              <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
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

        {/* Footer */}
        <div className="bg-gray-50 dark:bg-gray-900/50 px-4 sm:px-6 md:px-12 py-4 sm:py-6 border-t border-gray-100 dark:border-gray-800">
          <p className="text-[10px] sm:text-xs text-muted-foreground text-center">
            Define your target audiences to personalize AI-generated content
          </p>
          <div className="flex items-center justify-between gap-2 mt-5">
            <Button
              variant="outline"
              className=""
              onClick={() =>
                router.push(
                  "/social-studio/facebook-instagram/onboarding?step=3"
                )
              }
            >
              Back
            </Button>
            <div className="flex items-center gap-2">
              <Button
                onClick={onNext}
                variant="ghost"
                className="text-sm sm:text-base"
              >
                Skip
              </Button>
              <Button
                onClick={onNext}
                disabled={audiences.length === 0}
                className="text-sm sm:text-base bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-md hover:shadow-lg transition-all duration-200"
              >
                Continue
                <ArrowRight className="ml-2 h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Form Modal */}
      <TargetAudienceFormModal
        isOpen={isModalOpen}
        audience={editingAudience}
        onClose={handleCloseModal}
      />

      {/* Delete Confirmation Dialog */}
      <TargetAudienceDeleteDialog
        isOpen={deleteDialogOpen}
        audienceSummary={deletingAudience?.personaSummary}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        isDeleting={deleteMutation.isPending}
      />
    </Card>
  );
}
