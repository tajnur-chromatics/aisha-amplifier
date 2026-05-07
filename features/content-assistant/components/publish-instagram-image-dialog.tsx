"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useConnectedPages,
  usePublishImagePost,
} from "@/features/social/image-generator/hooks/use-custom-image-generator";
import type { ConnectedPage } from "@/features/social/image-generator/types";

interface PublishInstagramImageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customImageGeneratorId: number;
  initialCaption?: string;
  onPublishSuccess?: () => void;
}

export function PublishInstagramImageDialog({
  open,
  onOpenChange,
  customImageGeneratorId,
  initialCaption = "",
  onPublishSuccess,
}: PublishInstagramImageDialogProps) {
  const [selectedPageId, setSelectedPageId] = useState<number | null>(null);
  const [caption, setCaption] = useState(initialCaption);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);

  const { data: pages, isLoading: isLoadingPages } = useConnectedPages();
  const publishMutation = usePublishImagePost();

  const handlePlatformToggle = (platform: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform],
    );
  };

  const handlePublish = async () => {
    if (!selectedPageId || selectedPlatforms.length === 0) return;

    await publishMutation.mutateAsync({
      customImageGeneratorId,
      caption: caption.trim(),
      platform: selectedPlatforms,
      userPageTokenId: selectedPageId,
    });

    onOpenChange(false);
    // Reset form
    setSelectedPageId(null);
    setCaption(initialCaption);
    setSelectedPlatforms([]);
    onPublishSuccess?.();
  };

  const handleCancel = () => {
    onOpenChange(false);
    // Reset form
    setSelectedPageId(null);
    setCaption(initialCaption);
    setSelectedPlatforms([]);
  };

  useEffect(() => {
    if (open) {
      setCaption(initialCaption);
    }
  }, [open, initialCaption]);

  const activePages = pages?.filter((page) => page.isActive) || [];

  const selectedPage = activePages.find((page) => page.userPageTokenId === selectedPageId);
  const hasInstagramConnected = !!(
    selectedPage?.loginMethod === "instagram" ||
    (selectedPage?.instagramUserId && selectedPage?.instagramUsername)
  );

  // Clear Instagram from selected platforms if switching to a page without Instagram
  useEffect(() => {
    if (selectedPageId && !hasInstagramConnected) {
      setSelectedPlatforms((prev) => prev.filter((p) => p !== "instagram"));
    }
  }, [selectedPageId, hasInstagramConnected]);

  const isPublishDisabled = !selectedPageId || selectedPlatforms.length === 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Publish Image</DialogTitle>
          <DialogDescription>Publish your generated images to your social media pages.f</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Page Selection */}
          <div>
            <h4 className="text-sm font-medium mb-3">Select Page</h4>
            {isLoadingPages ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : activePages.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-sm text-muted-foreground">No active pages found. Please connect a page first.</p>
              </div>
            ) : (
              <Select value={selectedPageId?.toString()} onValueChange={(value) => setSelectedPageId(parseInt(value))}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a page to publish" />
                </SelectTrigger>
                <SelectContent>
                  {activePages.map((page: ConnectedPage) => (
                    <SelectItem key={page.userPageTokenId} value={page.userPageTokenId.toString()}>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{page.pageName}</span>
                        {page.isActive && (
                          <Badge variant="outline" className="text-xs">
                            Active
                          </Badge>
                        )}
                        {page.instagramUserId && page.instagramUsername && (
                          <span className="text-muted-foreground">• @{page.instagramUsername}</span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Caption Input */}
          <div>
            <Label htmlFor="caption" className="text-sm font-medium mb-2 block">
              Caption
            </Label>
            <Textarea
              id="caption"
              placeholder="Enter your caption with hashtags..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1">Add your caption and hashtags for the post</p>
          </div>

          {/* Platform Selection */}
          <div>
            <h4 className="text-sm font-medium mb-3">Select Platforms *</h4>
            {!selectedPageId ? (
              <p className="text-xs text-muted-foreground">Please select a page first to see available platforms</p>
            ) : (
              <div className="space-y-2">
                {hasInstagramConnected && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="instagram"
                      checked={selectedPlatforms.includes("instagram")}
                      onCheckedChange={() => handlePlatformToggle("instagram")}
                    />
                    <Label htmlFor="instagram" className="text-sm font-normal cursor-pointer">
                      Instagram
                    </Label>
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="facebook"
                    checked={selectedPlatforms.includes("facebook")}
                    onCheckedChange={() => handlePlatformToggle("facebook")}
                  />
                  <Label htmlFor="facebook" className="text-sm font-normal cursor-pointer">
                    Facebook
                  </Label>
                </div>
              </div>
            )}
            {selectedPageId && selectedPlatforms.length === 0 && (
              <p className="text-xs text-destructive mt-2">Please select at least one platform</p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={publishMutation.isPending}>
            Cancel
          </Button>
          <Button onClick={handlePublish} disabled={isPublishDisabled || publishMutation.isPending}>
            {publishMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Publishing...
              </>
            ) : (
              "Publish Post"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
