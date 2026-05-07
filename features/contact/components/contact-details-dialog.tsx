import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
// import { format } from "date-fns";
import { ContactMessage } from "../types/admin-contact.types";

interface ContactDetailsDialogProps {
  contact: ContactMessage | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ContactDetailsDialog = ({
  contact,
  open,
  onOpenChange,
}: ContactDetailsDialogProps) => {
  if (!contact) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Contact Message Details</DialogTitle>
          <DialogDescription>
            View complete information about this contact message
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status Badge */}
          <div>
            {contact.reply ? (
              <Badge variant="outline" className="bg-green-600">
                Replied
              </Badge>
            ) : (
              <Badge variant="destructive">Pending Reply</Badge>
            )}
          </div>

          <Separator />

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Contact Information</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Name</Label>
                <p className="mt-1 font-medium">{contact.name}</p>
              </div>

              <div>
                <Label className="text-muted-foreground">Email</Label>
                <p className="mt-1 font-medium">{contact.email}</p>
              </div>

              <div>
                <Label className="text-muted-foreground">Phone</Label>
                <p className="mt-1 font-medium">{contact.phone || "—"}</p>
              </div>

              {/* <div>
                <Label className="text-muted-foreground">Contact ID</Label>
                <p className="mt-1 font-medium">#{contact.id}</p>
              </div> */}
            </div>
          </div>

          <Separator />

          {/* Message */}
          <div className="space-y-2">
            <Label className="text-muted-foreground">Message</Label>
            <div className="mt-2 p-4 bg-muted rounded-lg">
              <p className="whitespace-pre-wrap">{contact.message}</p>
            </div>
          </div>

          {/* Reply (if exists) */}
          {contact.reply && (
            <>
              <Separator />
              <div className="space-y-2">
                <Label className="text-muted-foreground">Reply</Label>
                <div className="mt-2 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                  <p className="whitespace-pre-wrap">{contact.reply}</p>
                </div>
              </div>
            </>
          )}

          <Separator />

          {/* Tenant Information */}
          {/* <div className="space-y-4">
            <h3 className="font-semibold text-lg">Tenant Information</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Tenant Name</Label>
                <p className="mt-1 font-medium">{contact.tenantName}</p>
              </div>

              <div>
                <Label className="text-muted-foreground">Tenant Website</Label>
                <p className="mt-1 font-medium break-all">
                  {contact.tenantWebsite}
                </p>
              </div>
            </div>
          </div> */}

          {/* <Separator /> */}

          {/* Metadata */}
          {/* <div className="space-y-4">
            <h3 className="font-semibold text-lg">Metadata</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Sender ID</Label>
                <p className="mt-1 font-medium">{contact.senderId}</p>
              </div>

              <div>
                <Label className="text-muted-foreground">Responder ID</Label>
                <p className="mt-1 font-medium">
                  {contact.responderId || "—"}
                </p>
              </div>

              <div>
                <Label className="text-muted-foreground">Created At</Label>
                <p className="mt-1 font-medium">
                  {format(new Date(contact.createdAt), "PPpp")}
                </p>
              </div>
            </div>
          </div> */}
        </div>
      </DialogContent>
    </Dialog>
  );
};
