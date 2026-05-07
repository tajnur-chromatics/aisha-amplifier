"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import {
  useConnectedPages,
  usePublishImagePost,
} from "../hooks/use-custom-image-generator";
import type { ConnectedPage } from "../types";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface PublishImageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customImageGeneratorId: number;
  onPublishSuccess?: () => void;
}

export function PublishImageDialog({
  open,
  onOpenChange,
  customImageGeneratorId,
  onPublishSuccess,
}: PublishImageDialogProps) {
  const [selectedPageId, setSelectedPageId] = useState<number | null>(null);
  const [caption, setCaption] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [postType, setPostType] = useState<string>("normal");

  const { data: pages, isLoading: isLoadingPages } = useConnectedPages();
  const publishMutation = usePublishImagePost();

  const handlePlatformToggle = (platform: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    );
  };

  const handlePublish = async () => {
    if (!selectedPageId || selectedPlatforms.length === 0) return;

    await publishMutation.mutateAsync({
      customImageGeneratorId,
      caption: caption.trim(),
      platform: selectedPlatforms,
      userPageTokenId: selectedPageId,
      postType: showPostTypeSelection ? postType : "normal",
    });

    onOpenChange(false);
    // Reset form
    setSelectedPageId(null);
    setCaption("");
    setSelectedPlatforms([]);
    onPublishSuccess?.();
  };

  const handleCancel = () => {
    onOpenChange(false);
    // Reset form
    setSelectedPageId(null);
    setCaption("");
    setSelectedPlatforms([]);
    setPostType("normal");
  };

  const activePages = pages?.filter((page) => page.isActive) || [];
  const isPublishDisabled = !selectedPageId || selectedPlatforms.length === 0;

  // Show post type selection only when Instagram is selected (and not Facebook)
  const showPostTypeSelection =
    selectedPlatforms.includes("instagram") &&
    !selectedPlatforms.includes("facebook");

  // Reset post type to normal when Facebook is selected or Instagram is deselected
  useEffect(() => {
    if (!showPostTypeSelection) {
      setPostType("normal");
    }
  }, [showPostTypeSelection]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Publish Image</DialogTitle>
          <DialogDescription>
            Publish your generated images to your social media pages.
          </DialogDescription>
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
                <p className="text-sm text-muted-foreground">
                  No active pages found. Please connect a page first.
                </p>
              </div>
            ) : (
              <Select
                value={selectedPageId?.toString()}
                onValueChange={(value) => setSelectedPageId(parseInt(value))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a page to publish" />
                </SelectTrigger>
                <SelectContent>
                  {activePages.map((page: ConnectedPage) => (
                    <SelectItem
                      key={page.userPageTokenId}
                      value={page.userPageTokenId.toString()}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{page.pageName}</span>
                        {page.isActive && (
                          <Badge variant="outline" className="text-xs">
                            Active
                          </Badge>
                        )}
                        <span className="text-muted-foreground">
                          • @{page.instagramUsername}
                        </span>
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
            <p className="text-xs text-muted-foreground mt-1">
              Add your caption and hashtags for the post
            </p>
          </div>

          {/* Platform Selection */}
          <div>
            <h4 className="text-sm font-medium mb-3">Select Platforms *</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="instagram"
                  checked={selectedPlatforms.includes("instagram")}
                  onCheckedChange={() => handlePlatformToggle("instagram")}
                />
                <Label
                  htmlFor="instagram"
                  className="text-sm font-normal cursor-pointer"
                >
                  Instagram
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="facebook"
                  checked={selectedPlatforms.includes("facebook")}
                  onCheckedChange={() => handlePlatformToggle("facebook")}
                />
                <Label
                  htmlFor="facebook"
                  className="text-sm font-normal cursor-pointer"
                >
                  Facebook
                </Label>
              </div>
            </div>
            {selectedPlatforms.length === 0 && (
              <p className="text-xs text-destructive mt-2">
                Please select at least one platform
              </p>
            )}
          </div>

          {/* Post Type Selection - Only for Instagram-only posts */}
          {showPostTypeSelection && (
            <div>
              <h4 className="text-sm font-medium mb-3">Post Type</h4>
              <RadioGroup
                value={postType}
                onValueChange={setPostType}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="normal" id="normal" />
                  <Label htmlFor="normal" className="text-sm font-normal cursor-pointer">
                    Feed Post
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="story" id="story" />
                  <Label htmlFor="story" className="text-sm font-normal cursor-pointer">
                    Story
                  </Label>
                </div>
              </RadioGroup>
              <p className="text-xs text-muted-foreground mt-2">
                Stories are only available for Instagram
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={publishMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePublish}
            disabled={isPublishDisabled || publishMutation.isPending}
          >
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
