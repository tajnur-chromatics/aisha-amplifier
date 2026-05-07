"use client";

import { Loader2, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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
import { Switch } from "@/components/ui/switch";
import { useUpdatePageTokenSettings } from "@/features/users/hooks/use-user-brand-data";
import type { UserPageToken } from "@/features/users/types/user-tokens.types";

interface UpdatePreferencesDialogProps {
  token: UserPageToken;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const UpdatePreferencesDialog = ({ token, open, onOpenChange, onSuccess }: UpdatePreferencesDialogProps) => {
  const updateMutation = useUpdatePageTokenSettings();

  const [isAutoGenerationEnabled, setIsAutoGenerationEnabled] = useState(token.isAutoGenerationEnabled);
  const [isAutoPublishEnabled, setIsAutoPublishEnabled] = useState(token.isAutoPublishEnabled);
  const [isAutoReplyPublishForComment, setIsAutoReplyPublishForComment] = useState(token.isAutoReplyPublishForComment);
  const [isActive, setIsActive] = useState(token.isActive);
  const [isConnected, setIsConnected] = useState(token.isConnected);
  const [canCreateVideo, setCanCreateVideo] = useState(token.canCreateVideo ?? false);

  const handleReset = () => {
    setIsAutoGenerationEnabled(token.isAutoGenerationEnabled);
    setIsAutoPublishEnabled(token.isAutoPublishEnabled);
    setIsAutoReplyPublishForComment(token.isAutoReplyPublishForComment);
    setIsActive(token.isActive);
    setIsConnected(token.isConnected);
    setCanCreateVideo(token.canCreateVideo ?? false);
  };

  useEffect(() => {
    handleReset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token.userPageTokenId]);

  const handleSubmit = () => {
    updateMutation.mutate(
      {
        userPageTokenId: token.userPageTokenId,
        brandId: token.brandId,
        canCreateVideo,
        isAutoGenerationEnabled,
        isAutoPublishEnabled,
        isAutoReplyPublishForComment,
        isActive,
        isConnected,
      },
      {
        onSuccess: (data) => {
          if (data.isSuccess) {
            toast.success(data.message || "Preferences updated successfully");
            onOpenChange(false);
            handleReset();
            onSuccess?.();
          } else {
            toast.error(data.message || "Failed to update preferences");
          }
        },
        onError: (error: Error) => {
          toast.error(error.message || "Failed to update preferences");
        },
      },
    );
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      handleReset();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Update Preferences
          </DialogTitle>
          <DialogDescription>
            Configure automation settings for <span className="font-medium">{token.pageName}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Auto Generation</Label>
                <p className="text-sm text-muted-foreground">Automatically generate content for this page</p>
              </div>
              <Switch
                checked={isAutoGenerationEnabled}
                onCheckedChange={setIsAutoGenerationEnabled}
                disabled={updateMutation.isPending}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Auto Publish</Label>
                <p className="text-sm text-muted-foreground">Automatically publish generated content</p>
              </div>
              <Switch
                checked={isAutoPublishEnabled}
                onCheckedChange={setIsAutoPublishEnabled}
                disabled={updateMutation.isPending}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Auto Reply to Comments</Label>
                <p className="text-sm text-muted-foreground">Automatically reply to comments on published posts</p>
              </div>
              <Switch
                checked={isAutoReplyPublishForComment}
                onCheckedChange={setIsAutoReplyPublishForComment}
                disabled={updateMutation.isPending}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Active</Label>
                <p className="text-sm text-muted-foreground">Enable or disable this page token</p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} disabled={updateMutation.isPending} />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Create Video Content</Label>
                <p className="text-sm text-muted-foreground">Allow AI to generate video content for this page</p>
              </div>
              <Switch
                checked={canCreateVideo}
                onCheckedChange={setCanCreateVideo}
                disabled={updateMutation.isPending}
                data-testid="create-video-toggle"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Connected</Label>
                <p className="text-sm text-muted-foreground">Connection status with the platform</p>
              </div>
              <Switch checked={isConnected} onCheckedChange={setIsConnected} disabled={updateMutation.isPending} />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={updateMutation.isPending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={updateMutation.isPending}>
            {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Update Preferences
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
