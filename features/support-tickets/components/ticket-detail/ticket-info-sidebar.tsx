"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import DeleteTicketDialog from "@/features/support-tickets/components/delete-ticket-dialog";
import TicketFormModal from "@/features/support-tickets/components/ticket-form-modal";
import {
  getTicketCategoryLabel,
  getTicketPriorityLabel,
  getTicketStatusLabel,
  Ticket,
} from "@/features/support-tickets/types";
import { getPriorityColor, getStatusColor } from "@/features/support-tickets/utils/ticket-colors";
import { formatDateTime } from "@/utils/date";

interface TicketInfoSidebarProps {
  ticket: Ticket;
  onTicketUpdated: () => void;
}

export function TicketInfoSidebar({ ticket, onTicketUpdated }: TicketInfoSidebarProps) {
  const [editModal, setEditModal] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);

  const handleEditSuccess = () => {
    setEditModal(false);
    onTicketUpdated();
  };

  const handleDeleteSuccess = () => {
    setDeleteDialog(false);
    onTicketUpdated();
    window.history.back();
  };

  return (
    <div className="space-y-4 rounded-xl border bg-card p-4 lg:h-[calc(100vh-12rem)] lg:overflow-y-auto">
      {/* Ticket Details */}
      <div className="space-y-4">
        <h3 className="font-semibold">Ticket Details</h3>

        <div className="space-y-3 text-sm">
          <div>
            <p className="font-medium text-muted-foreground">Title</p>
            <p className="mt-1">{ticket.title}</p>
          </div>

          <div>
            <p className="font-medium text-muted-foreground">Description</p>
            <p className="mt-1 whitespace-pre-wrap">{ticket.description}</p>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="font-medium text-muted-foreground">Category</p>
              <p className="mt-1">{getTicketCategoryLabel(ticket.category)}</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Priority</p>
              <Badge className={getPriorityColor(ticket.priority)} variant="secondary">
                {getTicketPriorityLabel(ticket.priority)}
              </Badge>
            </div>
          </div>

          <div>
            <p className="font-medium text-muted-foreground">Status</p>
            <Badge className={getStatusColor(ticket.status)} variant="secondary">
              {getTicketStatusLabel(ticket.status)}
            </Badge>
          </div>

          <Separator />

          <div>
            <p className="font-medium text-muted-foreground">Created At</p>
            <p className="mt-1 text-sm text-muted-foreground">{formatDateTime(ticket.createdAt)}</p>
          </div>
        </div>
      </div>

      <Separator />

      {/* Actions */}
      <div className="space-y-2">
        <h3 className="font-semibold">Actions</h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={() => setEditModal(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-destructive hover:bg-destructive hover:text-destructive-foreground"
            onClick={() => setDeleteDialog(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Edit Modal */}
      <TicketFormModal ticket={ticket} open={editModal} onOpenChange={setEditModal} onSuccess={handleEditSuccess} />

      {/* Delete Dialog */}
      <DeleteTicketDialog
        ticket={ticket}
        open={deleteDialog}
        onOpenChange={setDeleteDialog}
        onSuccess={handleDeleteSuccess}
      />
    </div>
  );
}
