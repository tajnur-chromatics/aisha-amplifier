"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/auth/auth-context";
import { cn } from "@/lib/utils";
import { useDeleteAccount } from "../hooks/use-delete-account";

interface DeleteAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteAccountDialog({ open, onOpenChange }: DeleteAccountDialogProps) {
  const { user } = useAuth();
  const { mutate: deleteAccount, isPending } = useDeleteAccount();

  const [emailInput, setEmailInput] = useState("");
  const [deleteInput, setDeleteInput] = useState("");

  // Validation
  const isEmailValid = emailInput === user?.email;
  const isDeleteValid = deleteInput === "DELETE";
  const isFormValid = isEmailValid && isDeleteValid && !isPending;

  const handleDelete = () => {
    if (!isFormValid) return;

    deleteAccount(
      {
        deleteUserData: true,
        deleteUserAccount: true,
      },
      {
        onSuccess: () => {
          // Reset form (though user will be logged out)
          setEmailInput("");
          setDeleteInput("");
          onOpenChange(false);
        },
      },
    );
  };

  const handleCancel = () => {
    // Reset form when canceling
    setEmailInput("");
    setDeleteInput("");
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={isPending ? undefined : onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-destructive">Delete Account</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete your account and all associated data including:
          </AlertDialogDescription>
          <ul className="list-disc list-inside mt-2 space-y-1 text-sm text-muted-foreground">
            <li>Your profile and account information</li>
            <li>All social media data and posts</li>
            <li>AI-generated content</li>
            <li>Scheduled posts</li>
            <li>Content Assistant conversation history</li>
            <li>All other data associated with your account</li>
          </ul>
          <p className="mt-3 text-sm font-semibold text-foreground">
            You will be logged out and redirected to the home page.
          </p>
        </AlertDialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="email-confirm-account">Please type your email to confirm</Label>
            <Input
              id="email-confirm-account"
              type="email"
              placeholder={user?.email || "your@email.com"}
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              disabled={isPending}
              autoComplete="off"
              className={cn(
                isEmailValid &&
                  "border-green-600 text-green-600 font-semibold focus-visible:border-green-600 focus-visible:ring-green-600/50 dark:border-green-500 dark:text-green-500 dark:focus-visible:border-green-500 dark:focus-visible:ring-green-500/50",
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="delete-confirm-account">
              Type <span className="font-mono font-bold">DELETE</span> to confirm
            </Label>
            <Input
              id="delete-confirm-account"
              type="text"
              placeholder="DELETE"
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              disabled={isPending}
              autoComplete="off"
              className={cn(
                isDeleteValid &&
                  "border-green-700 text-green-700 font-semibold focus-visible:border-green-700 focus-visible:ring-green-700/50 dark:border-green-500 dark:text-green-500 dark:focus-visible:border-green-500 dark:focus-visible:ring-green-500/50",
              )}
            />
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleCancel} disabled={isPending}>
            Cancel
          </AlertDialogCancel>
          <Button onClick={handleDelete} disabled={!isFormValid} variant="destructive">
            {isPending ? "Deleting..." : "Delete Account"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
