"use client";

import { AlertCircle, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useTickets } from "../hooks/use-tickets";
import { Ticket } from "../types";
import DeleteTicketDialog from "./delete-ticket-dialog";
import TicketFormModal from "./ticket-form-modal";
import TicketsTable from "./tickets-table";
import TicketsTableSkeleton from "./tickets-table-skeleton";

export default function SupportTicketsContainer() {
  const router = useRouter();
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 10;

  const [createModal, setCreateModal] = useState<boolean>(false);
  const [editModal, setEditModal] = useState<{
    open: boolean;
    ticket: Ticket | null;
  }>({ open: false, ticket: null });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    ticket: Ticket | null;
  }>({ open: false, ticket: null });

  const { data, isLoading, isError, refetch } = useTickets({
    PageNumber: pageNumber,
    PageSize: pageSize,
  });

  const handleDeleteClick = (ticket: Ticket) => {
    setDeleteDialog({ open: true, ticket });
  };

  const handleViewClick = (ticket: Ticket) => {
    router.push(`/support-tickets/${ticket.ticketId}`);
  };

  const handleEditClick = (ticket: Ticket) => {
    setEditModal({ open: true, ticket });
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

  if (isError) {
    return (
      <div className="space-y-4">
        {/* Header with Create Button */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Support Tickets</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              View and manage your support tickets. Track the status and details of your requests.
            </p>
          </div>
          <Button onClick={() => setCreateModal(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Ticket
          </Button>
        </div>

        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Failed to load support tickets. Please try again.</AlertDescription>
        </Alert>

        {/* Create Ticket Modal */}
        <TicketFormModal open={createModal} onOpenChange={setCreateModal} onSuccess={handleCreateSuccess} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with Create Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Support Tickets</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            View and manage your support tickets. Track the status and details of your requests.
          </p>
        </div>
        <Button onClick={() => setCreateModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Ticket
        </Button>
      </div>

      {/* Loading State */}
      {isLoading && <TicketsTableSkeleton />}

      {/* Table or Empty State */}
      {!isLoading && data && (
        <>
          {data.data.length > 0 ? (
            <>
              <TicketsTable
                tickets={data.data}
                pagination={data.pagination}
                currentPage={pageNumber}
                onPageChange={setPageNumber}
                onDeleteClick={handleDeleteClick}
                onViewClick={handleViewClick}
                onEditClick={handleEditClick}
              />
            </>
          ) : (
            /* Empty State */
            <div className="rounded-xl border bg-card p-8 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <AlertCircle className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">No support tickets</h3>
              <p className="mx-auto max-w-md text-sm text-muted-foreground">
                You haven&apos;t created any support tickets yet. Click the &quot;New Ticket&quot; button to create one.
              </p>
            </div>
          )}
        </>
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

      {/* Delete Ticket Dialog */}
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
