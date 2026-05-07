"use client";

import { useState } from "react";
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
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { usePublishCustomPost } from "@/features/social/custom-post-generator/hooks/use-custom-post-generator";
import type { ConnectedPage } from "@/features/social-connections/facebook/types";

interface PublishPostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customPostGeneratorId: number;
  onPublishSuccess?: () => void;
}

export function PublishPostDialog({
  open,
  onOpenChange,
  customPostGeneratorId,
  onPublishSuccess,
}: PublishPostDialogProps) {
  const [selectedPageId, setSelectedPageId] = useState<number | null>(null);

  const { data: pagesData, isLoading: isLoadingPages } = useConnectedPages();
  const publishMutation = usePublishCustomPost();

  const handlePublish = async () => {
    if (!selectedPageId) return;

    await publishMutation.mutateAsync({
      customPostGeneratorId,
      userPageTokenId: selectedPageId,
    });

    onOpenChange(false);
    setSelectedPageId(null);
    onPublishSuccess?.();
  };

  const handleCancel = () => {
    onOpenChange(false);
    setSelectedPageId(null);
  };

  const activePages =
    pagesData?.filter((page: ConnectedPage) => page.isActive) || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Publish to Facebook</DialogTitle>
          <DialogDescription>
            Select a Facebook page to publish this post.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Facebook Page</label>
            {isLoadingPages ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : activePages.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">
                  No active Facebook pages found. Please connect a page first.
                </p>
              </div>
            ) : (
              <Select
                value={selectedPageId?.toString()}
                onValueChange={(value) => setSelectedPageId(parseInt(value))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a Facebook page" />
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
                          <Badge variant="secondary" className="text-xs">
                            Active
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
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
            disabled={!selectedPageId || publishMutation.isPending}
            className="bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white"
          >
            {publishMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Publishing...
              </>
            ) : (
              "Publish to Facebook"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
