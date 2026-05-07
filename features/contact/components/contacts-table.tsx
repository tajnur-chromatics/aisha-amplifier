import { formatDistanceToNow } from "date-fns";
import { Eye, Mail, MessageSquare, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ContactMessage } from "../types/admin-contact.types";

interface ContactsTableProps {
  contacts: ContactMessage[];
  onViewDetails: (contact: ContactMessage) => void;
  onSendInvite: (contact: ContactMessage) => void;
  onReply: (contact: ContactMessage) => void;
  onDelete: (contact: ContactMessage) => void;
}

export const ContactsTable = ({ contacts, onViewDetails, onSendInvite, onReply, onDelete }: ContactsTableProps) => {
  if (!contacts || contacts.length === 0) {
    return (
      <div className="rounded-xl bg-card border border-border overflow-hidden">
        <div className="p-8 text-center text-muted-foreground">No contacts found</div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-card border border-border  overflow-hidden p-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Message</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {contacts.map((contact) => (
            <TableRow
              key={contact.id}
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => onViewDetails(contact)}
            >
              <TableCell className="font-medium">{contact.name}</TableCell>
              <TableCell>{contact.email}</TableCell>
              <TableCell>{contact.phone || "—"}</TableCell>
              <TableCell className="max-w-xs truncate">{contact.message}</TableCell>
              <TableCell>
                {contact.reply ? (
                  <Badge variant="outline" className="bg-green-600 text-white border-0">
                    Replied
                  </Badge>
                ) : (
                  <Badge variant="destructive">Pending</Badge>
                )}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(contact.createdAt), {
                  addSuffix: true,
                })}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => onViewDetails(contact)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>View Details</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className={contact.reply ? "cursor-not-allowed" : undefined}>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onReply(contact)}
                            disabled={!!contact.reply}
                            data-testid="reply-button"
                            className={contact.reply ? "pointer-events-none" : undefined}
                          >
                            <MessageSquare className="h-4 w-4" />
                          </Button>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>{contact.reply ? "Already Replied" : "Reply"}</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => onSendInvite(contact)}>
                          <Mail className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Send Invite</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => onDelete(contact)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Delete</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
