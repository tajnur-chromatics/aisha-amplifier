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
import { useResendInvitation } from "../hooks/use-resend-invitation";
import { UserInvitation } from "../types/invitation.types";

interface ResendInvitationDialogProps {
  invitation: UserInvitation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ResendInvitationDialog = ({ invitation, open, onOpenChange }: ResendInvitationDialogProps) => {
  const { mutate: resendInvitation, isPending } = useResendInvitation();

  const handleResend = () => {
    if (!invitation) return;

    resendInvitation(invitation.userInvitationId, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Resend Invitation?</AlertDialogTitle>
          <AlertDialogDescription>
            This will resend the invitation email to{" "}
            <span className="font-medium text-foreground">{invitation?.fullName}</span> ({invitation?.email}). The
            previous invitation link will be replaced with a new one.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="resend-invitation-cancel" disabled={isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction data-testid="resend-invitation-confirm" onClick={handleResend} disabled={isPending}>
            {isPending ? "Resending..." : "Resend Invitation"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
