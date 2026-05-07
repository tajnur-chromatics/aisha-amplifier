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
import { useCancelInvitation } from "../hooks/use-cancel-invitation";
import { UserInvitation } from "../types/invitation.types";

interface CancelInvitationDialogProps {
  invitation: UserInvitation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CancelInvitationDialog = ({
  invitation,
  open,
  onOpenChange,
}: CancelInvitationDialogProps) => {
  const { mutate: cancelInvitation, isPending } = useCancelInvitation();

  const handleCancel = () => {
    if (!invitation) return;

    cancelInvitation(invitation.userInvitationId, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel Invitation?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to cancel the invitation for {invitation?.fullName} ({invitation?.email})?
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleCancel}
            disabled={isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isPending ? "Cancelling..." : "Cancel Invitation"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
