"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Loader2, AlertTriangle } from "lucide-react";

interface TwoFactorCardProps {
  isTwoFactorEnabled: boolean;
  onToggle: () => void;
  isToggling: boolean;
}

export const TwoFactorCard = ({
  isTwoFactorEnabled,
  onToggle,
  isToggling,
}: TwoFactorCardProps) => {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const handleSwitchChange = (checked: boolean) => {
    if (isTwoFactorEnabled && !checked) {
      // Show confirmation dialog when disabling 2FA
      setShowConfirmDialog(true);
    } else {
      // Enable 2FA directly
      onToggle();
    }
  };

  const handleConfirmDisable = () => {
    onToggle();
    setShowConfirmDialog(false);
  };

  const handleCancelDisable = () => {
    setShowConfirmDialog(false);
  };
  return (
    <Card className="h-full flex flex-col bg-card">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <ShieldCheck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Two-Factor Authentication</CardTitle>
            <CardDescription>
              Add an extra layer of security to your account
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex items-center">
        <div className="w-full flex items-center justify-between gap-2 p-4 rounded-lg bg-muted/50">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium">Status:</p>
              {isTwoFactorEnabled ? (
                <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                  Enabled
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-medium text-gray-800">
                  Disabled
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground max-w-md">
              {isTwoFactorEnabled
                ? "Your account is now secured with an extra layer of protection. Any login attempt from an unrecognized device will require a second verification step, to ensure it's really you."
                : "Protect your account from unauthorized access. By enabling two-factor authentication, you will be asked for both your password and a time-sensitive verification code sent to your email each time you sign in."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {isToggling && (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            )}
            <Switch
              checked={isTwoFactorEnabled}
              onCheckedChange={handleSwitchChange}
              disabled={isToggling}
              className="data-[state=checked]:bg-green-600"
            />
          </div>
        </div>
      </CardContent>

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Disable Two-Factor Authentication?
            </DialogTitle>
            <DialogDescription className="space-y-2 pt-2">
              <span>
                Disabling two-factor authentication will make your account less
                secure.
              </span>
              <span className="font-medium">
                Are you sure you want to continue? You can re-enable it at any
                time.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0 space-x-2">
            <Button
              variant="outline"
              onClick={handleCancelDisable}
              disabled={isToggling}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDisable}
              disabled={isToggling}
            >
              {isToggling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Disable 2FA
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};
