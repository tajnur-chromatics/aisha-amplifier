"use client";

import { Eye, Pencil, Trash2 } from "lucide-react";
import { SmartPagination } from "@/components/common/smart-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ROLES } from "@/constants/auth/roles";
import { useAuth } from "@/context/auth/auth-context";
import { formatDateTime } from "@/utils/date";
import {
  getTicketCategoryLabel,
  getTicketPriorityLabel,
  getTicketStatusLabel,
  Ticket,
  TicketPagination,
} from "../types";

interface TicketsTableProps {
  tickets: Ticket[];
  pagination: TicketPagination;
  currentPage: number;
  onPageChange: (page: number) => void;
  onDeleteClick: (ticket: Ticket) => void;
  onViewClick: (ticket: Ticket) => void;
  onEditClick: (ticket: Ticket) => void;
}

const thClass = "font-bold text-neutral-900 dark:text-neutral-100 h-12";

const getPriorityColor = (priority: number): string => {
  switch (priority) {
    case 3: // High
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    case 2: // Medium
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    case 1: // Low
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  }
};

const getStatusColor = (status: number): string => {
  switch (status) {
    case 1: // Open
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    case 2: // In Progress
      return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
    case 3: // Resolved
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case 4: // Closed
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    case 5: // Reopened
      return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  }
};

export default function TicketsTable({
  tickets,
  pagination,
  currentPage,
  onPageChange,
  onDeleteClick,
  onViewClick,
  onEditClick,
}: TicketsTableProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.Admin || user?.role === ROLES.SuperAdmin;

  return (
    <div className="space-y-4">
      {/* Table */}
      <div className="w-full overflow-x-auto rounded-xl border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-card border-b-2 border-neutral-400 dark:border-neutral-600">
              <TableHead className={thClass}>Ticket ID</TableHead>
              <TableHead className={thClass}>Created At</TableHead>
              {isAdmin && <TableHead className={thClass}>User</TableHead>}
              <TableHead className={thClass}>Title</TableHead>
              <TableHead className={thClass}>Category</TableHead>
              <TableHead className={thClass}>Priority</TableHead>
              <TableHead className={thClass}>Status</TableHead>
              <TableHead className={`${thClass} text-right`}>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <tbody aria-hidden="true" className="table-row h-2"></tbody>
          <TableBody>
            {tickets.map((ticket) => (
              <TableRow
                key={ticket.ticketId}
                className="hover:bg-muted/50 border-b border-neutral-300 dark:border-neutral-700"
              >
                <TableCell className="h-16">
                  <span className="font-mono text-sm text-muted-foreground">#{ticket.ticketId}</span>
                </TableCell>
                <TableCell className="h-16">
                  <span className="text-sm text-muted-foreground">{formatDateTime(ticket.createdAt)}</span>
                </TableCell>
                {isAdmin && (
                  <TableCell className="h-16">
                    <span className="text-sm">{ticket.userName || "—"}</span>
                  </TableCell>
                )}
                <TableCell className="h-16">
                  <div className="max-w-xs">
                    <p className="truncate font-medium text-sm">{ticket.title}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{ticket.description}</p>
                  </div>
                </TableCell>
                <TableCell className="h-16">
                  <span className="text-sm">{getTicketCategoryLabel(ticket.category)}</span>
                </TableCell>
                <TableCell className="h-16">
                  <Badge className={getPriorityColor(ticket.priority)} variant="secondary">
                    {getTicketPriorityLabel(ticket.priority)}
                  </Badge>
                </TableCell>
                <TableCell className="h-16">
                  <Badge className={getStatusColor(ticket.status)} variant="secondary">
                    {getTicketStatusLabel(ticket.status)}
                  </Badge>
                </TableCell>
                <TableCell className="h-16 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {/* View Ticket */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => onViewClick(ticket)}
                          data-testid="view-ticket-button"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>View Details</TooltipContent>
                    </Tooltip>

                    {/* Edit Ticket */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => onEditClick(ticket)}
                          data-testid="edit-ticket-button"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Edit Ticket</TooltipContent>
                    </Tooltip>

                    {/* Delete Ticket */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => onDeleteClick(ticket)}
                          data-testid="delete-ticket-button"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Delete Ticket</TooltipContent>
                    </Tooltip>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <tbody aria-hidden="true" className="table-row h-2"></tbody>
        </Table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="mt-4">
          <SmartPagination currentPage={currentPage} totalPages={pagination.totalPages} onPageChange={onPageChange} />
        </div>
      )}
    </div>
  );
}
