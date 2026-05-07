import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useReplyContact } from "../hooks/use-reply-contact";
import { ContactMessage } from "../types/admin-contact.types";

interface ReplyContactDialogProps {
  contact: ContactMessage | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ReplyContactDialog = ({ contact, open, onOpenChange }: ReplyContactDialogProps) => {
  const { mutate: replyContact, isPending } = useReplyContact();

  if (!contact) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const reply = formData.get("reply") as string;

    if (!reply.trim()) return;

    replyContact(
      { id: contact.id, reply },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Reply to Contact</DialogTitle>
          <DialogDescription>
            Send a reply to {contact.name} ({contact.email})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg bg-muted p-4">
            <Label className="text-muted-foreground text-xs uppercase tracking-wide">Original Message</Label>
            <p className="mt-2 whitespace-pre-wrap text-sm">{contact.message}</p>
          </div>

          {contact.reply ? (
            <>
              <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-950">
                <Label className="text-xs uppercase tracking-wide text-green-700 dark:text-green-400">Reply Sent</Label>
                <p className="mt-2 whitespace-pre-wrap text-sm">{contact.reply}</p>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reply">Your Reply</Label>
                <Textarea
                  id="reply"
                  name="reply"
                  placeholder="Type your reply here..."
                  rows={5}
                  required
                  disabled={isPending}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Sending..." : "Send Reply"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
