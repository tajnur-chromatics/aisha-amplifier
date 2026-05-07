import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteInvitation } from "../hooks/use-delete-invitation";
import { UserInvitation } from "../types/invitation.types";

interface DeleteInvitationDialogProps {
  invitation: UserInvitation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const DeleteInvitationDialog = ({ invitation, open, onOpenChange }: DeleteInvitationDialogProps) => {
  const { mutate: deleteInvitation, isPending } = useDeleteInvitation();

  const handleDelete = () => {
    if (!invitation) return;

    deleteInvitation(invitation.userInvitationId, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Invitation?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete the invitation for {invitation?.fullName} ({invitation?.email})? This action
            cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isPending ? "Deleting..." : "Delete Invitation"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
