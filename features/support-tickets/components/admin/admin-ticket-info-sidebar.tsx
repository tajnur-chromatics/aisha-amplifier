"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import DeleteTicketDialog from "@/features/support-tickets/components/delete-ticket-dialog";
import TicketFormModal from "@/features/support-tickets/components/ticket-form-modal";
import { useUpdateTicketStatus } from "@/features/support-tickets/hooks/use-update-ticket-status";
import {
  getTicketCategoryLabel,
  getTicketPriorityLabel,
  getTicketStatusLabel,
  Ticket,
  TicketStatus,
} from "@/features/support-tickets/types";
import { formatDateTime } from "@/utils/date";
import { getErrorMessage } from "@/utils/error";

interface AdminTicketInfoSidebarProps {
  ticket: Ticket;
  onTicketUpdated: () => void;
}

export function AdminTicketInfoSidebar({ ticket, onTicketUpdated }: AdminTicketInfoSidebarProps) {
  const [editModal, setEditModal] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const updateStatusMutation = useUpdateTicketStatus();

  const handleEditSuccess = () => {
    setEditModal(false);
    onTicketUpdated();
  };

  const handleDeleteSuccess = () => {
    setDeleteDialog(false);
    onTicketUpdated();
    window.history.back();
  };

  const handleStatusChange = (statusValue: string) => {
    const newStatus = Number(statusValue) as TicketStatus;
    updateStatusMutation.mutate(
      { ticketId: ticket.ticketId, status: newStatus },
      {
        onSuccess: () => {
          toast.success("Status updated successfully");
          onTicketUpdated();
        },
        onError: (error) => {
          const message = getErrorMessage(error);
          toast.error(message || "Failed to update status");
        },
      },
    );
  };

  return (
    <div className="space-y-4 rounded-xl border bg-card p-4 lg:h-[calc(100vh-12rem)] lg:overflow-y-auto">
      {/* Ticket Details */}
      <div>
        <h3 className="mb-3 text-lg font-semibold">Ticket Details</h3>

        <div className="space-y-3">
          <div>
            <p className="font-medium text-muted-foreground">Title</p>
            <p className="mt-1 text-sm">{ticket.title}</p>
          </div>

          <div>
            <p className="font-medium text-muted-foreground">Description</p>
            <p className="mt-1 text-sm">{ticket.description}</p>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="font-medium text-muted-foreground">Category</p>
              <p className="mt-1 text-sm">{getTicketCategoryLabel(ticket.category)}</p>
            </div>

            <div>
              <p className="font-medium text-muted-foreground">Priority</p>
              <Badge className="mt-1" variant="secondary">
                {getTicketPriorityLabel(ticket.priority)}
              </Badge>
            </div>
          </div>

          <div>
            <p className="font-medium text-muted-foreground">Status</p>
            <Select
              value={ticket.status.toString()}
              onValueChange={handleStatusChange}
              disabled={updateStatusMutation.isPending}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TicketStatus.Open.toString()}>{getTicketStatusLabel(TicketStatus.Open)}</SelectItem>
                <SelectItem value={TicketStatus.InProgress.toString()}>
                  {getTicketStatusLabel(TicketStatus.InProgress)}
                </SelectItem>
                <SelectItem value={TicketStatus.Resolved.toString()}>
                  {getTicketStatusLabel(TicketStatus.Resolved)}
                </SelectItem>
                <SelectItem value={TicketStatus.Closed.toString()}>
                  {getTicketStatusLabel(TicketStatus.Closed)}
                </SelectItem>
                <SelectItem value={TicketStatus.Reopened.toString()}>
                  {getTicketStatusLabel(TicketStatus.Reopened)}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <p className="font-medium text-muted-foreground">Created At</p>
            <p className="mt-1 text-sm">{formatDateTime(ticket.createdAt)}</p>
          </div>

          {ticket.userName && (
            <div>
              <p className="font-medium text-muted-foreground">Created By</p>
              <p className="mt-1 text-sm">{ticket.userName}</p>
            </div>
          )}
        </div>
      </div>

      <Separator />

      {/* Actions */}
      <div>
        <h3 className="mb-2 text-sm font-semibold">Actions</h3>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1 rounded-lg" onClick={() => setEditModal(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button variant="destructive" className="flex-1 rounded-lg" onClick={() => setDeleteDialog(true)}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Edit Modal */}
      <TicketFormModal ticket={ticket} open={editModal} onOpenChange={setEditModal} onSuccess={handleEditSuccess} />

      {/* Delete Dialog */}
      {deleteDialog && (
        <DeleteTicketDialog
          ticket={ticket}
          open={deleteDialog}
          onOpenChange={setDeleteDialog}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
}
