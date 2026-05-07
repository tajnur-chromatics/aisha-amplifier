import { differenceInMinutes, parseISO } from "date-fns";
import { Loader2, Lock, Unlock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUnlockUser } from "@/features/users/hooks/use-users";
import { getErrorMessage } from "@/utils/error";

interface UnlockUserDialogProps {
  userId: number;
  userName: string;
  userLockoutEnd: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (message: string) => void;
}

export default function UnlockUserDialog({
  userId,
  userName,
  userLockoutEnd,
  open,
  onOpenChange,
  onSuccess,
}: UnlockUserDialogProps) {
  const unlockUser = useUnlockUser();
  const [error, setError] = useState<string | null>(null);

  const handleUnlock = () => {
    setError(null);
    unlockUser.mutate(userId, {
      onSuccess: (response) => {
        if (response.isSuccess) {
          onOpenChange(false);
          onSuccess?.(response.message);
        } else {
          const errorMessage = response.message || "Failed to unlock user";
          setError(errorMessage);
        }
      },
      onError: (err: Error) => {
        // Extract backend error message using utility
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
      },
    });
  };

  // Calculate lockout time remaining
  const getLockoutMessage = (): string | null => {
    if (!userLockoutEnd) return null;

    // Parse backend timestamp directly (it's already in UTC with +00:00 offset)
    const lockoutDate = parseISO(userLockoutEnd);
    // Get current time
    const now = new Date();

    // Calculate difference in minutes
    const minutesRemaining = differenceInMinutes(lockoutDate, now);

    if (minutesRemaining < 60) {
      return `Locked out - Auto unlocks in ${minutesRemaining} ${minutesRemaining === 1 ? "minute" : "minutes"}`;
    }

    const hoursRemaining = Math.floor(minutesRemaining / 60);
    const remainingMinutes = minutesRemaining % 60;

    if (hoursRemaining < 24) {
      return `Locked out - Auto unlocks in ${hoursRemaining} ${hoursRemaining === 1 ? "hour" : "hours"}${remainingMinutes > 0 ? ` ${remainingMinutes} ${remainingMinutes === 1 ? "minute" : "minutes"}` : ""}`;
    }

    const daysRemaining = Math.floor(hoursRemaining / 24);
    const remainingHours = hoursRemaining % 24;

    return `Locked out - Auto unlocks in ${daysRemaining} ${daysRemaining === 1 ? "day" : "days"}${remainingHours > 0 ? ` ${remainingHours} ${remainingHours === 1 ? "hour" : "hours"}` : ""}`;
  };

  const lockoutMessage = getLockoutMessage();

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        onOpenChange(isOpen);
        // Clear error state when dialog closes (any method: cancel, escape, click outside)
        if (!isOpen) {
          setError(null);
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-amber-100 dark:bg-amber-900/30 rounded-full p-2">
              <Unlock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <DialogTitle>Unlock User</DialogTitle>
          </div>
          <DialogDescription className="pt-2">
            You are about to unlock <span className="font-semibold text-foreground">{userName}</span>. They will be able
            to log in again immediately.
          </DialogDescription>
        </DialogHeader>

        {/* Lockout Details */}
        {lockoutMessage && (
          <div className="bg-muted rounded-lg p-4 space-y-2">
            <div className="flex items-start gap-2">
              <Lock className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div className="space-y-1 text-sm">
                <p className="font-medium text-foreground">{lockoutMessage}</p>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={unlockUser.isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleUnlock}
            disabled={unlockUser.isPending}
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            {unlockUser.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Unlocking...
              </>
            ) : (
              <>
                <Unlock className="mr-2 h-4 w-4" />
                Unlock User
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
