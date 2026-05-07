"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import DeleteTicketDialog from "@/features/support-tickets/components/delete-ticket-dialog";
import TicketFormModal from "@/features/support-tickets/components/ticket-form-modal";
import TicketsTable from "@/features/support-tickets/components/tickets-table";
import TicketsTableSkeleton from "@/features/support-tickets/components/tickets-table-skeleton";
import { useTickets } from "@/features/support-tickets/hooks/use-tickets";
import { Ticket, TicketCategory, TicketPriority, TicketStatus } from "@/features/support-tickets/types";
import { TicketFilters } from "./ticket-filters";

export default function AdminSupportTicketsContainer() {
  const router = useRouter();
  const [pageNumber, setPageNumber] = useState(1);
  const [createModal, setCreateModal] = useState<boolean>(false);
  const [editModal, setEditModal] = useState<{ open: boolean; ticket: Ticket | null }>({
    open: false,
    ticket: null,
  });
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; ticket: Ticket | null }>({
    open: false,
    ticket: null,
  });

  // Filter state
  const [filters, setFilters] = useState<{
    UserId?: number;
    Title?: string;
    Priority?: TicketPriority;
    Status?: TicketStatus;
    Category?: TicketCategory;
  }>({});

  // Fetch tickets with filters
  const { data, isLoading, isError, refetch } = useTickets({
    ...filters,
    PageNumber: pageNumber,
    PageSize: 10,
  });

  const tickets = data?.data || [];
  const pagination = data?.pagination || {
    currentPage: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
    itemsPerPage: 10,
  };

  const handleCreateSuccess = () => {
    setCreateModal(false);
    refetch();
  };

  const handleEditSuccess = () => {
    setEditModal({ open: false, ticket: null });
    refetch();
  };

  const handleDeleteSuccess = () => {
    setDeleteDialog({ open: false, ticket: null });
    refetch();
  };

  const handleEditClick = (ticket: Ticket) => {
    setEditModal({ open: true, ticket });
  };

  const handleDeleteClick = (ticket: Ticket) => {
    setDeleteDialog({ open: true, ticket });
  };

  const handleViewClick = (ticket: Ticket) => {
    router.push(`/admin/support-tickets/${ticket.ticketId}`);
  };

  const handleFiltersChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setPageNumber(1); // Reset to first page when filters change
  };

  return (
    <div className="space-y-4">
      {/* Header with Create Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Support Tickets</h1>
          <p className="mt-2 text-sm text-muted-foreground">Manage and respond to user support tickets</p>
        </div>
        <Button onClick={() => setCreateModal(true)} data-testid="create-ticket-button">
          <Plus className="mr-2 h-4 w-4" />
          New Ticket
        </Button>
      </div>

      {/* Filters */}
      <TicketFilters onFiltersChange={handleFiltersChange} />

      {/* Table or Skeleton */}
      {isLoading ? (
        <TicketsTableSkeleton />
      ) : isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-8 text-center dark:border-red-800 dark:bg-red-950">
          <p className="text-sm text-red-600 dark:text-red-400">Failed to load tickets. Please try again.</p>
          <Button variant="outline" className="mt-4" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : (
        <TicketsTable
          tickets={tickets}
          pagination={pagination}
          currentPage={pageNumber}
          onPageChange={setPageNumber}
          onDeleteClick={handleDeleteClick}
          onViewClick={handleViewClick}
          onEditClick={handleEditClick}
        />
      )}

      {/* Create Ticket Modal */}
      <TicketFormModal open={createModal} onOpenChange={setCreateModal} onSuccess={handleCreateSuccess} />

      {/* Edit Ticket Modal */}
      {editModal.ticket && (
        <TicketFormModal
          ticket={editModal.ticket}
          open={editModal.open}
          onOpenChange={(open) => setEditModal({ ...editModal, open })}
          onSuccess={handleEditSuccess}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteDialog.ticket && (
        <DeleteTicketDialog
          ticket={deleteDialog.ticket}
          open={deleteDialog.open}
          onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
}
