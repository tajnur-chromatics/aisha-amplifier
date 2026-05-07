"use client";

import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { getPriorityColor, getStatusColor } from "@/features/support-tickets/utils/ticket-colors";
import { formatDateTime } from "@/utils/date";
import { getTicketCategoryLabel, getTicketPriorityLabel, getTicketStatusLabel, Ticket } from "../types";

interface TicketDetailModalProps {
  ticket: Ticket;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function TicketDetailModal({ ticket, open, onOpenChange }: TicketDetailModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <DialogTitle className="text-xl">Ticket #{ticket.ticketId}</DialogTitle>
              <DialogDescription>{ticket.title}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Separator />

        <div className="space-y-6">
          {/* Status and Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Status</p>
              <Badge className={getStatusColor(ticket.status)} variant="secondary">
                {getTicketStatusLabel(ticket.status)}
              </Badge>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Priority</p>
              <Badge className={getPriorityColor(ticket.priority)} variant="secondary">
                {getTicketPriorityLabel(ticket.priority)}
              </Badge>
            </div>
          </div>

          {/* Category */}
          <div>
            <p className="text-sm font-medium text-muted-foreground">Category</p>
            <p className="mt-1 text-sm">{getTicketCategoryLabel(ticket.category)}</p>
          </div>

          {/* Description */}
          <div>
            <p className="text-sm font-medium text-muted-foreground">Description</p>
            <div className="mt-2 rounded-lg border bg-muted/50 p-4">
              <p className="whitespace-pre-wrap text-sm">{ticket.description}</p>
            </div>
          </div>

          <Separator />

          {/* Metadata */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium text-muted-foreground">Created By</p>
              <p className="mt-1">{ticket.userName}</p>
            </div>
            <div>
              <p className="font-medium text-muted-foreground">Created At</p>
              <p className="mt-1">{formatDateTime(ticket.createdAt)}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
