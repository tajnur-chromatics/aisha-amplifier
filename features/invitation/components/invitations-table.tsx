import { format, formatDistanceToNow } from "date-fns";
import { Send, Trash2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { UserInvitation } from "../types/invitation.types";

interface InvitationsTableProps {
  invitations: UserInvitation[];
  onCancel: (invitation: UserInvitation) => void;
  onResend: (invitation: UserInvitation) => void;
  onDelete: (invitation: UserInvitation) => void;
}

export const InvitationsTable = ({ invitations, onCancel, onResend, onDelete }: InvitationsTableProps) => {
  if (!invitations || invitations.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="p-8 text-center text-muted-foreground">No invitations found</div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden p-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Full Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Expires</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invitations.map((invitation) => (
            <TableRow key={invitation.userInvitationId}>
              <TableCell className="font-medium">{invitation.email}</TableCell>
              <TableCell>{invitation.fullName}</TableCell>
              <TableCell>
                <Badge variant="outline">{invitation.roleName}</Badge>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(invitation.expiresDt), {
                  addSuffix: true,
                })}
              </TableCell>
              <TableCell>
                <Badge variant="outline">{invitation.status}</Badge>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {invitation.createdAt ? format(new Date(invitation.createdAt), "dd MMM, yyyy 'at' hh:mm a") : "—"}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          data-testid={`resend-invitation-${invitation.userInvitationId}`}
                          onClick={() => onResend(invitation)}
                          disabled={invitation.status !== "Pending"}
                        >
                          <Send className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {invitation.status === "Pending" ? "Resend Invitation" : `Cannot resend (${invitation.status})`}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          data-testid={`cancel-invitation-${invitation.userInvitationId}`}
                          onClick={() => onCancel(invitation)}
                          disabled={invitation.status !== "Pending"}
                        >
                          <XCircle className="h-4 w-4 text-destructive" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {invitation.status === "Pending" ? "Cancel Invitation" : `Cannot cancel (${invitation.status})`}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          data-testid={`delete-invitation-${invitation.userInvitationId}`}
                          onClick={() => onDelete(invitation)}
                          disabled={invitation.status !== "Pending" && invitation.status !== "Cancelled"}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {invitation.status === "Pending" || invitation.status === "Cancelled"
                          ? "Delete Invitation"
                          : `Cannot delete (${invitation.status})`}
                      </TooltipContent>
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
