import { TriangleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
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

export type DeleteCommentType = "comment" | "ai-reply" | "scheduled-reply";

interface DeleteCommentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  type: DeleteCommentType;
  isDeleting?: boolean;
  errorMessage?: string | null;
}

const getDialogContent = (type: DeleteCommentType) => {
  switch (type) {
    case "scheduled-reply":
      return {
        title: "Cancel Scheduled Reply?",
        description:
          "Are you sure you want to cancel this scheduled AI reply? The reply will not be published. This action cannot be undone.",
        actionText: "Cancel Reply",
      };
    case "ai-reply":
      return {
        title: "Delete AI Reply?",
        description:
          "Are you sure you want to delete this AI reply? This will remove the reply from the social platform. This action cannot be undone.",
        actionText: "Delete",
      };
    default:
      return {
        title: "Delete Comment?",
        description:
          "Are you sure you want to delete this comment? This will remove the comment from the social platform. This action cannot be undone.",
        actionText: "Delete",
      };
  }
};

export function DeleteCommentDialog({
  open,
  onOpenChange,
  onConfirm,
  type,
  isDeleting,
  errorMessage,
}: DeleteCommentDialogProps) {
  const { title, description, actionText } = getDialogContent(type);
  const isScheduled = type === "scheduled-reply";

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {errorMessage && (
          <Alert variant="destructive" className="rounded-xl max-h-24 overflow-y-auto [overflow-wrap:anywhere]">
            <TriangleAlert className="h-4 w-4" />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
            disabled={isDeleting}
            className={
              isScheduled
                ? "bg-amber-600 text-white hover:bg-amber-700"
                : "bg-destructive text-white hover:bg-destructive/90"
            }
          >
            {isDeleting ? (isScheduled ? "Cancelling..." : "Deleting...") : actionText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
