import { ReactNode, useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useTriggerPostTopUp } from "@/features/users/hooks/use-users";
import { TriggerPostTopUpResponse } from "@/features/users/types";

interface AiModalComponentProps {
  children: ReactNode;
  userId: number;
  onSuccess?: () => void;
}

export default function AiModalComponent({ children, userId, onSuccess }: AiModalComponentProps) {
  const triggerTopUp = useTriggerPostTopUp();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTopUp = () => {
    setError(null);
    triggerTopUp.mutate(userId, {
      onSuccess: (data: TriggerPostTopUpResponse) => {
        if (data.isSuccess) {
          toast.success("AI content generation triggered successfully!");
          setOpen(false);
          onSuccess?.();
        } else {
          setError(data.message || "Failed to trigger AI Content generation");
          toast.error(data.message || "Failed to trigger AI Content generation");
        }
      },
      onError: (err: Error) => {
        setError(err?.message || "Failed to trigger AI Content generation");
        toast.error("Failed to trigger AI Content generation");
        setOpen(true);
      },
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>You are going to generate AI contents.</AlertDialogDescription>
        </AlertDialogHeader>

        {/* error inside modal */}
        {error && <p className="text-sm text-red-500 mt-2">{error}</p>}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={triggerTopUp.isPending}>Cancel</AlertDialogCancel>
          <Button onClick={handleTopUp} disabled={triggerTopUp.isPending}>
            {triggerTopUp.isPending ? "Sending..." : "Proceed to Generate"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
