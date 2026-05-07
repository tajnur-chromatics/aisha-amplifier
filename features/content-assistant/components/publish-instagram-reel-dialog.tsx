"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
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
  usePublishReelPost,
} from "@/features/social/reel-generator/hooks/use-custom-reel-generator";
import type { ConnectedPage, PublishReelPostRequest } from "@/features/social/reel-generator/types";
import { getTikTokConnectionStatus } from "@/features/social-connections/tiktok/services/tiktok-auth.service";
import type { TikTokConnectionStatus } from "@/features/social-connections/tiktok/types";

interface PublishInstagramReelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customReelGeneratorId: number;
  initialCaption?: string;
  onPublishSuccess?: () => void;
}

export function PublishInstagramReelDialog({
  open,
  onOpenChange,
  customReelGeneratorId,
  initialCaption = "",
  onPublishSuccess,
}: PublishInstagramReelDialogProps) {
  const [selectedPageId, setSelectedPageId] = useState<number | null>(null);
  const [caption, setCaption] = useState(initialCaption);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [tiktokStatus, setTiktokStatus] = useState<TikTokConnectionStatus>({
    isConnected: false,
  });
  const [isLoadingTikTok, setIsLoadingTikTok] = useState(false);

  const { data: pages, isLoading: isLoadingPages } = useConnectedPages();
  const publishMutation = usePublishReelPost();

  // Fetch TikTok connection status when dialog opens
  useEffect(() => {
    if (open) {
      setIsLoadingTikTok(true);
      getTikTokConnectionStatus()
        .then((status) => {
          setTiktokStatus(status);
        })
        .catch(() => {
          setTiktokStatus({ isConnected: false });
        })
        .finally(() => {
          setIsLoadingTikTok(false);
        });
    }
  }, [open]);

  // Determine platform availability
  const activePages = pages?.filter((page) => page.isActive) || [];
  const hasFacebookPages = activePages.some((page) => page.pageName && page.loginMethod !== "instagram");
  const hasInstagramAccounts = activePages.some((page) => page.instagramUserId && page.instagramUsername);
  const hasTikTok = tiktokStatus.isConnected;

  // Determine if loading
  const isLoadingConnections = isLoadingPages || isLoadingTikTok;

  // Get dynamic label for page/account selection
  const getAccountSelectionLabel = () => {
    const hasInstagram = selectedPlatforms.includes("instagram");
    const hasFacebook = selectedPlatforms.includes("facebook");

    if (hasInstagram && hasFacebook) {
      return "Select Facebook and Instagram Account *";
    } else if (hasInstagram) {
      return "Select Instagram Account *";
    } else if (hasFacebook) {
      return "Select Page *";
    }
    return "";
  };

  // Filter pages based on selected platforms
  const getFilteredOptions = () => {
    const hasInstagram = selectedPlatforms.includes("instagram");
    const hasFacebook = selectedPlatforms.includes("facebook");

    if (hasInstagram && hasFacebook) {
      return activePages;
    } else if (hasInstagram) {
      return activePages.filter((page) => page.instagramUserId && page.instagramUsername);
    } else if (hasFacebook) {
      return activePages.filter((page) => page.pageName && page.loginMethod !== "instagram");
    }
    return [];
  };

  const filteredPages = getFilteredOptions();

  const handlePlatformToggle = (platform: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform],
    );
    // Reset page selection when platforms change
    setSelectedPageId(null);
  };

  // Generate platform-specific success message
  const getSuccessMessage = (platforms: string[]) => {
    if (platforms.length === 0) return "";

    const platformNames: Record<string, string> = {
      instagram: "Instagram",
      facebook: "Facebook",
      tiktok: "TikTok",
    };

    const names = platforms.map((p) => platformNames[p] || p);

    if (names.length === 1) {
      return `Reel published to ${names[0]} successfully!`;
    } else if (names.length === 2) {
      return `Reel published to ${names[0]} and ${names[1]} successfully!`;
    } else {
      const last = names.pop();
      return `Reel published to ${names.join(", ")}, and ${last} successfully!`;
    }
  };

  const handlePublish = async () => {
    if (selectedPlatforms.length === 0) return;

    // Validate: If Instagram/Facebook is selected, page must be selected
    const needsPageSelection = selectedPlatforms.includes("instagram") || selectedPlatforms.includes("facebook");
    if (needsPageSelection && !selectedPageId) return;

    const publishPayload: PublishReelPostRequest = {
      customReelGeneratorId,
      caption: caption.trim(),
      platform: selectedPlatforms,
      ...(selectedPageId && { userPageTokenId: selectedPageId }),
      ...(selectedPlatforms.includes("tiktok") &&
        tiktokStatus.userTikTokTokenId && {
          userTikTokTokenId: tiktokStatus.userTikTokTokenId,
        }),
    };

    try {
      const result = await publishMutation.mutateAsync(publishPayload);

      // Only show success toast if the mutation succeeded
      if (result.isSuccess !== false) {
        toast.success(getSuccessMessage(selectedPlatforms));
      }

      onOpenChange(false);
      // Reset form
      setSelectedPageId(null);
      setCaption(initialCaption);
      setSelectedPlatforms([]);
      onPublishSuccess?.();
    } catch (error) {
      console.error("Publish failed:", error);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    // Reset form
    setSelectedPageId(null);
    setCaption(initialCaption);
    setSelectedPlatforms([]);
  };

  // Determine if publish button should be disabled
  const isPublishDisabled = useMemo(() => {
    if (selectedPlatforms.length === 0) return true;
    if (publishMutation.isPending) return true;

    // If only TikTok is selected, no page selection needed
    const onlyTikTok = selectedPlatforms.length === 1 && selectedPlatforms.includes("tiktok");
    if (onlyTikTok) return false;

    // If Instagram or Facebook is selected, page must be selected
    const needsPageSelection = selectedPlatforms.includes("instagram") || selectedPlatforms.includes("facebook");
    if (needsPageSelection && !selectedPageId) return true;

    return false;
  }, [selectedPlatforms, selectedPageId, publishMutation.isPending]);

  // Show if page/account selection should be visible
  const showPageSelection = selectedPlatforms.includes("instagram") || selectedPlatforms.includes("facebook");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Publish Reel</DialogTitle>
          <DialogDescription>Publish your generated reel to your social media pages.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Platform Selection */}
          <div>
            <h4 className="text-sm font-medium mb-3">Select Platforms *</h4>
            {isLoadingConnections ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="space-y-2">
                {/* Instagram */}
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="instagram"
                      checked={selectedPlatforms.includes("instagram")}
                      onCheckedChange={() => handlePlatformToggle("instagram")}
                      disabled={!hasInstagramAccounts}
                    />
                    <Label
                      htmlFor="instagram"
                      className={`text-sm font-normal ${
                        hasInstagramAccounts ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                      }`}
                    >
                      Instagram
                    </Label>
                  </div>
                  {!hasInstagramAccounts && (
                    <p className="text-xs text-muted-foreground ml-6">
                      <Link href="/social-studio/facebook-instagram" className="text-primary hover:underline">
                        Connect Instagram Account
                      </Link>{" "}
                      to publish
                    </p>
                  )}
                </div>

                {/* Facebook */}
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="facebook"
                      checked={selectedPlatforms.includes("facebook")}
                      onCheckedChange={() => handlePlatformToggle("facebook")}
                      disabled={!hasFacebookPages}
                    />
                    <Label
                      htmlFor="facebook"
                      className={`text-sm font-normal ${
                        hasFacebookPages ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                      }`}
                    >
                      Facebook
                    </Label>
                  </div>
                  {!hasFacebookPages && (
                    <p className="text-xs text-muted-foreground ml-6">
                      <Link href="/social-studio/facebook-instagram" className="text-primary hover:underline">
                        Connect Facebook Page
                      </Link>{" "}
                      to publish
                    </p>
                  )}
                </div>

                {/* TikTok */}
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="tiktok"
                      checked={selectedPlatforms.includes("tiktok")}
                      onCheckedChange={() => handlePlatformToggle("tiktok")}
                      disabled={!hasTikTok}
                    />
                    <Label
                      htmlFor="tiktok"
                      className={`text-sm font-normal ${
                        hasTikTok ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                      }`}
                    >
                      TikTok
                    </Label>
                    {tiktokStatus.isConnected && tiktokStatus.displayName && (
                      <Badge variant="secondary" className="text-xs">
                        {tiktokStatus.displayName}
                      </Badge>
                    )}
                  </div>
                  {!hasTikTok && (
                    <p className="text-xs text-muted-foreground ml-6">
                      <Link href="/social-studio/tiktok" className="text-primary hover:underline">
                        Connect TikTok Account
                      </Link>{" "}
                      to publish
                    </p>
                  )}
                </div>
              </div>
            )}
            {selectedPlatforms.length === 0 && !isLoadingConnections && (
              <p className="text-xs text-destructive mt-2">Please select at least one platform</p>
            )}
          </div>

          {/* Page/Account Selection - Conditional */}
          {showPageSelection && (
            <div>
              <h4 className="text-sm font-medium mb-3">{getAccountSelectionLabel()}</h4>
              {filteredPages.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-sm text-muted-foreground">
                    No active accounts found. Please connect an account first.
                  </p>
                </div>
              ) : (
                <Select
                  value={selectedPageId?.toString()}
                  onValueChange={(value) => setSelectedPageId(parseInt(value))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select an account to publish" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredPages.map((page: ConnectedPage) => {
                      const showBoth =
                        selectedPlatforms.includes("instagram") && selectedPlatforms.includes("facebook");
                      const showInstagram =
                        selectedPlatforms.includes("instagram") && !selectedPlatforms.includes("facebook");
                      const showFacebook =
                        selectedPlatforms.includes("facebook") && !selectedPlatforms.includes("instagram");

                      return (
                        <SelectItem key={page.userPageTokenId} value={page.userPageTokenId.toString()}>
                          <div className="flex flex-col gap-1">
                            {/* Show Facebook page if needed */}
                            {(showFacebook || showBoth) && page.pageName && (
                              <div className="flex items-center gap-2">
                                <FacebookLogo className="h-4 w-4" />
                                <span className="font-medium">{page.pageName}</span>
                                {showFacebook && (
                                  <Badge variant="secondary" className="text-xs">
                                    Facebook Page
                                  </Badge>
                                )}
                              </div>
                            )}
                            {/* Show Instagram account if needed */}
                            {(showInstagram || showBoth) && page.instagramUsername && (
                              <div className="flex items-center gap-2">
                                <InstagramLogo className="h-4 w-4" />
                                <span className="font-medium">@{page.instagramUsername}</span>
                                {showInstagram && (
                                  <Badge variant="secondary" className="text-xs">
                                    Instagram Account
                                  </Badge>
                                )}
                              </div>
                            )}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              )}
            </div>
          )}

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
            <p className="text-xs text-muted-foreground mt-1">Add your caption and hashtags for the reel</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={publishMutation.isPending}>
            Cancel
          </Button>
          <Button onClick={handlePublish} disabled={isPublishDisabled}>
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
