"use client";

import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ROLES } from "@/constants/auth";
import { useAuth } from "@/context/auth/auth-context";
import { DeleteAccountDialog } from "./delete-account-dialog";
import { DeleteDataDialog } from "./delete-data-dialog";

export function DangerZoneCard() {
  const { user } = useAuth();
  const [isDataDialogOpen, setIsDataDialogOpen] = useState(false);
  const [isAccountDialogOpen, setIsAccountDialogOpen] = useState(false);
  if (user?.role !== ROLES.User) return null;
  return (
    <>
      <Card id="delete-data" className="border-destructive scroll-mt-20 bg-card">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
          </div>
          <CardDescription>Irreversible actions that will permanently delete your data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Delete Social Media Data */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 border border-destructive/20 rounded-lg bg-destructive/5">
            <div className="flex-1">
              <h4 className="font-semibold text-foreground">Delete Social Media Data</h4>
              <p className="text-sm text-muted-foreground mt-1 max-w-[800px]">
                Permanently delete all your social media posts, AI-generated content, scheduled posts, and conversation
                history. This will not delete your account.
              </p>
            </div>
            <Button variant="destructive" onClick={() => setIsDataDialogOpen(true)} className="sm:shrink-0">
              Delete Data
            </Button>
          </div>

          {/* Delete Account */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 border border-destructive/20 rounded-lg bg-destructive/5">
            <div className="flex-1">
              <h4 className="font-semibold text-foreground">Delete Account</h4>
              <p className="text-sm text-muted-foreground mt-1 max-w-[800px]">
                Permanently delete your account and all associated data. You will be logged out and your account cannot
                be recovered.
              </p>
            </div>
            <Button variant="destructive" onClick={() => setIsAccountDialogOpen(true)} className="sm:shrink-0">
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <DeleteDataDialog open={isDataDialogOpen} onOpenChange={setIsDataDialogOpen} />
      <DeleteAccountDialog open={isAccountDialogOpen} onOpenChange={setIsAccountDialogOpen} />
    </>
  );
}
