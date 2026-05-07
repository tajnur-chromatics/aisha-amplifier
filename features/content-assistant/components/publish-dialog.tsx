"use client";

import { CheckCircle2, ChevronDown, Loader2, RefreshCw, XCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { useBrandContext } from "@/context/brand-context";
import { usePublishInstantly } from "@/features/aisha-scheduler/hooks/use-publish-instantly";
import { deleteAishaAIContent } from "@/features/aisha-scheduler/services/aisha-scheduler.service";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import type { ConnectedPage } from "@/features/brand/types";
import { getTikTokConnectionStatus } from "@/features/social-connections/tiktok/services/tiktok-auth.service";
import type { TikTokConnectionStatus } from "@/features/social-connections/tiktok/types";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/utils/error";
import { getAccountAvatarUrl } from "@/utils/social";

type ContentType = "text" | "image" | "video";

// Tracks publish status per item during sequential publishing
type PublishItemStatus = "pending" | "publishing" | "success" | "failed";

interface PublishItem {
  platform: string;
  userPageTokenId: number;
  label: string; // Page name
  avatarUrl?: string;
  status: PublishItemStatus;
  errorMessage?: string;
}

interface PublishDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contentType: ContentType;
  platforms?: string[];
  bentoAIContentId?: number;
  customPostGeneratorId?: number;
  customImageGeneratorId?: number;
  customReelGeneratorId?: number;
  onPublishSuccess?: () => void;
  onSaveContent?: () => Promise<number>;
}

const PLATFORM_OPTIONS: Record<ContentType, string[]> = {
  text: ["facebook"],
  image: ["facebook", "instagram"],
  video: ["facebook", "instagram", "tiktok"],
};

export function PublishDialog({
  open,
  onOpenChange,
  contentType,
  platforms,
  bentoAIContentId: bentoAIContentIdProp,
  onPublishSuccess,
  onSaveContent,
}: PublishDialogProps) {
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);

  // Key change: per-platform page selection { facebook: [id1, id2], instagram: [id3] }
  const [selectedPageIds, setSelectedPageIds] = useState<Record<string, number[]>>({});

  const [tiktokStatus, setTiktokStatus] = useState<TikTokConnectionStatus>({ isConnected: false });
  const [isLoadingTikTok, setIsLoadingTikTok] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  // Sequential publish tracking
  const [publishQueue, setPublishQueue] = useState<PublishItem[]>([]);
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const brandId = params.brandId as string;

  const { selectedBrand } = useBrandContext();
  const { data: socialTokens, isLoading: isLoadingPages } = useConnectedPages(selectedBrand?.brandId);

  const allPages = useMemo(() => {
    if (!socialTokens) return [];
    return socialTokens.flatMap((token) => token.connectedPages ?? []);
  }, [socialTokens]);

  const activePages = useMemo(() => allPages.filter((page) => page.isActive), [allPages]);
  const availablePlatforms = PLATFORM_OPTIONS[contentType];

  useEffect(() => {
    if (open && contentType === "video") {
      setIsLoadingTikTok(true);
      getTikTokConnectionStatus()
        .then((status) => setTiktokStatus(status))
        .catch(() => setTiktokStatus({ isConnected: false }))
        .finally(() => setIsLoadingTikTok(false));
    }
  }, [open, contentType]);

  // Close dialog on route change (handles persistent panels like quick chat)
  useEffect(() => {
    if (open) onOpenChange(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) {
      setSelectedPlatforms([]);
      setSelectedPageIds({});
      setIsPublishing(false);
      setPublishQueue([]);
    } else if (platforms?.length) {
      setSelectedPlatforms(platforms);
    }
  }, [open, platforms]);

  const hasFacebookPages = activePages.some((page) => page.pageName && page.loginMethod !== "instagram");
  const hasInstagramAccounts = activePages.some((page) => page.instagramUserId && page.instagramUsername);
  const hasTikTok = tiktokStatus.isConnected;
  const isLoadingConnections = isLoadingPages || (contentType === "video" && isLoadingTikTok);

  const handlePlatformToggle = (platform: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform],
    );
    // Clear page selections only for the toggled platform
    setSelectedPageIds((prev) => {
      const next = { ...prev };
      delete next[platform];
      return next;
    });
  };

  const isPlatformDisabled = (platform: string) => {
    if (platform === "facebook") return !hasFacebookPages;
    if (platform === "instagram") return !hasInstagramAccounts;
    if (platform === "tiktok") return !hasTikTok;
    return false;
  };

  const getPlatformConnectUrl = (platform: string) => {
    if (platform === "tiktok") return "/social-studio/tiktok";
    const connectionPlatform = platform === "facebook" ? "facebook-instagram" : "instagram";
    return `/brands/${brandId}/settings?step=2&platform=${connectionPlatform}`;
  };

  const getPlatformLabel = (platform: string) => {
    const labels: Record<string, string> = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok" };
    return labels[platform] ?? platform;
  };

  // Per-platform page lists — fully separate, no cross-contamination
  const getPlatformPages = useCallback(
    (platform: string): ConnectedPage[] => {
      if (platform === "facebook") return activePages.filter((p) => p.pageName && p.loginMethod !== "instagram");
      if (platform === "instagram") return activePages.filter((p) => p.instagramUserId && p.instagramUsername);
      return [];
    },
    [activePages],
  );

  // Auto-select when only one page available per platform
  useEffect(() => {
    selectedPlatforms.forEach((platform) => {
      if (platform === "tiktok") return;
      const pages = getPlatformPages(platform);
      if (pages.length === 1) {
        setSelectedPageIds((prev) => {
          if (prev[platform]?.length) return prev;
          return { ...prev, [platform]: [pages[0].userPageTokenId] };
        });
      }
    });
  }, [selectedPlatforms, getPlatformPages]);

  const togglePageForPlatform = (platform: string, pageId: number) => {
    setSelectedPageIds((prev) => {
      const current = prev[platform] ?? [];
      const next = current.includes(pageId) ? current.filter((id) => id !== pageId) : [...current, pageId];
      return { ...prev, [platform]: next };
    });
  };

  const needsPageSelection =
    selectedPlatforms.includes("facebook") ||
    selectedPlatforms.includes("instagram") ||
    selectedPlatforms.includes("tiktok");

  const getPageSelectionLabel = () => {
    const hasInstagram = selectedPlatforms.includes("instagram");
    const hasFacebook = selectedPlatforms.includes("facebook");
    const hasTikTok = selectedPlatforms.includes("tiktok");
    const count = [hasFacebook, hasInstagram, hasTikTok].filter(Boolean).length;
    if (count > 1) return "Select Pages / Accounts";
    if (hasInstagram) return "Select Instagram Account";
    if (hasFacebook) return "Select Facebook Page";
    if (hasTikTok) return "Select TikTok Account";
    return "";
  };

  const publishInstantly = usePublishInstantly(false);
  const handleCancel = () => {
    onOpenChange(false);
  };

  const handlePublish = async () => {
    if (isPublishDisabled) return;

    let contentId = bentoAIContentIdProp;
    let savedNewContent = false;
    if (!contentId) {
      if (!onSaveContent) return;
      setIsPublishing(true);
      try {
        contentId = await onSaveContent();
        savedNewContent = true;
      } catch {
        setIsPublishing(false);
        return;
      }
    }

    setIsPublishing(true);

    // Build the queue with labels for progress display
    const queue: PublishItem[] = [];

    for (const platform of selectedPlatforms) {
      if (platform === "tiktok" && tiktokStatus.userTikTokTokenId) {
        queue.push({
          platform: "tiktok",
          userPageTokenId: tiktokStatus.userTikTokTokenId,
          label: tiktokStatus.displayName ?? "TikTok",
          avatarUrl: tiktokStatus.avatarUrl,
          status: "pending",
        });
      } else {
        const pageIds = selectedPageIds[platform] ?? [];
        const pages = getPlatformPages(platform);
        for (const pageId of pageIds) {
          const page = pages.find((p) => p.userPageTokenId === pageId);
          if (!page) continue;
          queue.push({
            platform,
            userPageTokenId: pageId,
            label: platform === "instagram" ? `@${page.instagramUsername}` : (page.pageName ?? ""),
            avatarUrl: getAccountAvatarUrl(page),
            status: "pending",
          });
        }
      }
    }

    setPublishQueue(queue);

    let successCount = 0;
    let failureCount = 0;

    for (let i = 0; i < queue.length; i++) {
      // Stagger publishes with a 3s delay between each (skip before the first)
      if (i > 0) await new Promise((resolve) => setTimeout(resolve, 3000));

      const item = queue[i];

      // Mark current item as "publishing"
      setPublishQueue((prev) => prev.map((q, idx) => (idx === i ? { ...q, status: "publishing" } : q)));

      try {
        await publishInstantly.mutateAsync({
          contentId,
          platform: item.platform,
          userPageTokenId: item.userPageTokenId,
          bentoSchedulerId: null,
        });
        successCount++;
        setPublishQueue((prev) => prev.map((q, idx) => (idx === i ? { ...q, status: "success" } : q)));
      } catch (error) {
        failureCount++;
        const errorMsg = getErrorMessage(error);
        setPublishQueue((prev) =>
          prev.map((q, idx) => (idx === i ? { ...q, status: "failed", errorMessage: errorMsg } : q)),
        );
      }
    }

    setIsPublishing(false);

    if (failureCount === 0) {
      const message = `Published successfully to ${successCount} destination${successCount > 1 ? "s" : ""}.`;
      toast.success(message);
      onOpenChange(false);
      onPublishSuccess?.();
    } else if (successCount > 0) {
      toast.warning(`${successCount} published, ${failureCount} failed.`);
    } else {
      if (savedNewContent) {
        try {
          await deleteAishaAIContent(contentId);
        } catch {
          // Silently ignore cleanup failure
        }
      }
    }
  };

  const handleRetry = async (index: number) => {
    const item = publishQueue[index];
    if (!item || item.status !== "failed") return;

    const contentId = bentoAIContentIdProp;
    if (!contentId) return;

    setPublishQueue((prev) =>
      prev.map((q, idx) => (idx === index ? { ...q, status: "publishing", errorMessage: undefined } : q)),
    );

    try {
      await publishInstantly.mutateAsync({
        contentId,
        platform: item.platform,
        userPageTokenId: item.userPageTokenId,
        bentoSchedulerId: null,
      });
      setPublishQueue((prev) => prev.map((q, idx) => (idx === index ? { ...q, status: "success" } : q)));
    } catch (error) {
      const errorMsg = getErrorMessage(error);
      setPublishQueue((prev) =>
        prev.map((q, idx) => (idx === index ? { ...q, status: "failed", errorMessage: errorMsg } : q)),
      );
    }
  };

  const isPublishDisabled = useMemo(() => {
    if (selectedPlatforms.length === 0) return true;
    const onlyTikTok = selectedPlatforms.length === 1 && selectedPlatforms.includes("tiktok");
    if (onlyTikTok) return false;
    // Each selected FB/IG platform must have at least one page chosen
    const fbigPlatforms = selectedPlatforms.filter((p) => p === "facebook" || p === "instagram");
    const allHavePages = fbigPlatforms.every((p) => (selectedPageIds[p]?.length ?? 0) > 0);
    if (!allHavePages) return true;
    return false;
  }, [selectedPlatforms, selectedPageIds]);

  const GRID_COLS: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-3",
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (isPublishing) return;
        onOpenChange(value);
      }}
    >
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Publish Content</DialogTitle>
          <DialogDescription>
            {platforms?.length ? "Select a page to publish your content." : "Select platforms and pages."}
          </DialogDescription>
        </DialogHeader>
        <div className="border-b" />

        <div className="space-y-5 pb-4">
          {/* Platform Selection */}
          {!platforms?.length && (
            <div>
              <h4 className="text-sm font-medium mb-3">Platforms</h4>
              {isLoadingConnections ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className={cn("grid gap-3", GRID_COLS[availablePlatforms.length])}>
                  {availablePlatforms.map((platform) => {
                    const disabled = isPlatformDisabled(platform);
                    const isSelected = selectedPlatforms.includes(platform);
                    return (
                      <div key={platform} className="space-y-1">
                        <div
                          data-testid={`platform-card-${platform}`}
                          onClick={() => !disabled && handlePlatformToggle(platform)}
                          className={cn(
                            "flex items-center justify-between border rounded-lg px-3 py-2 transition-colors",
                            disabled
                              ? "opacity-50 cursor-not-allowed bg-muted"
                              : "cursor-pointer hover:bg-primary/10 border-primary/50 bg-primary/5",
                            isSelected && "ring-1 ring-primary",
                          )}
                        >
                          <Label
                            htmlFor={`platform-${platform}`}
                            className="text-sm font-medium cursor-pointer"
                            onClick={(e) => e.preventDefault()}
                          >
                            {getPlatformLabel(platform)}
                          </Label>
                          <Checkbox
                            id={`platform-${platform}`}
                            checked={isSelected}
                            onClick={(e) => e.stopPropagation()}
                            onCheckedChange={() => handlePlatformToggle(platform)}
                            disabled={disabled}
                          />
                        </div>
                        {disabled && (
                          <p className="text-xs text-muted-foreground ml-1">
                            <button
                              type="button"
                              className="text-primary hover:underline"
                              onClick={() => {
                                const url = getPlatformConnectUrl(platform);
                                onOpenChange(false);
                                // Navigate after the 200ms close animation finishes
                                // to prevent re-render from restarting the CSS animation
                                setTimeout(() => router.push(url), 250);
                              }}
                            >
                              Connect {getPlatformLabel(platform)}
                            </button>{" "}
                            to publish
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Page / Account Selection — separate per platform */}
          <AnimatePresence>
            {needsPageSelection && !isPublishing && publishQueue.length === 0 && (
              <motion.div
                key="page-selection"
                initial={{ opacity: 0, height: 0, y: -8 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
                style={{ overflow: "hidden" }}
              >
                <h4 className="text-sm font-medium mb-3">{getPageSelectionLabel()} *</h4>
                <Accordion type="multiple" defaultValue={selectedPlatforms} className="space-y-2">
                  {(["facebook", "instagram", "tiktok"] as const).map((platform) => {
                    if (!selectedPlatforms.includes(platform)) return null;

                    const isTikTok = platform === "tiktok";
                    const pages = isTikTok ? [] : getPlatformPages(platform);
                    const selectedForPlatform = selectedPageIds[platform] ?? [];

                    const getPlatformIcon = () => {
                      if (platform === "facebook") return <FacebookLogo className="h-5 w-5 shrink-0" />;
                      if (platform === "instagram") return <InstagramLogo className="h-5 w-5 shrink-0" />;
                      return <TikTokLogo className="h-5 w-5 shrink-0" />;
                    };

                    const getItemCount = () => {
                      if (isTikTok) return tiktokStatus.isConnected ? 1 : 0;
                      return pages.length;
                    };

                    const getItemLabel = () => {
                      const count = getItemCount();
                      if (platform === "facebook") return count === 1 ? "page" : "pages";
                      return count === 1 ? "account" : "accounts";
                    };

                    return (
                      <AccordionItem key={platform} value={platform} className="border rounded-xl overflow-hidden">
                        <AccordionTrigger className="group px-4 py-3 hover:bg-muted/40 hover:no-underline [&>svg]:hidden">
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                              {getPlatformIcon()}
                              <span className="text-sm font-medium">{getPlatformLabel(platform)}</span>
                              {(isTikTok ? tiktokStatus.isConnected : selectedForPlatform.length > 0) && (
                                <Badge variant="secondary" className="text-xs">
                                  {isTikTok ? "1 selected" : `${selectedForPlatform.length} selected`}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground text-xs">
                              <span>
                                {getItemCount()} {getItemLabel()}
                              </span>
                              <ChevronDown className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                            </div>
                          </div>
                        </AccordionTrigger>

                        <AccordionContent className="pb-0 bg-muted/20">
                          {isTikTok ? (
                            tiktokStatus.isConnected ? (
                              <div
                                data-testid="page-item-tiktok"
                                className="flex items-center justify-between px-4 py-2.5 border-t border-border/50 bg-primary/5"
                              >
                                <div className="flex items-center gap-2">
                                  <Avatar className="h-7 w-7">
                                    {tiktokStatus.avatarUrl ? (
                                      <AvatarImage src={tiktokStatus.avatarUrl} alt={tiktokStatus.displayName} />
                                    ) : null}
                                    <AvatarFallback className="text-xs bg-muted">
                                      {tiktokStatus.platformUserName?.[0]?.toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="text-sm">@{tiktokStatus.platformUserName}</span>
                                </div>
                                <Checkbox checked disabled />
                              </div>
                            ) : (
                              <div className="px-4 py-3 text-sm text-muted-foreground">
                                No active TikTok accounts found.
                              </div>
                            )
                          ) : pages.length === 0 ? (
                            <div className="px-4 py-3 text-sm text-muted-foreground">
                              No active {getPlatformLabel(platform)} accounts found.
                            </div>
                          ) : (
                            pages.map((page) => {
                              const isChecked = selectedForPlatform.includes(page.userPageTokenId);
                              const label = platform === "instagram" ? page.instagramUsername : page.pageName;

                              return (
                                <div
                                  key={page.userPageTokenId}
                                  data-testid={`page-item-${platform}-${page.userPageTokenId}`}
                                  onClick={() => togglePageForPlatform(platform, page.userPageTokenId)}
                                  className={cn(
                                    "flex items-center justify-between px-4 py-2.5 cursor-pointer transition-colors border-t border-border/50 hover:bg-muted/50",
                                    isChecked && "bg-primary/5",
                                  )}
                                >
                                  <div className="flex items-center gap-2">
                                    <Avatar className="h-7 w-7">
                                      <AvatarImage src={getAccountAvatarUrl(page)} alt={label} />
                                      <AvatarFallback className="text-xs bg-muted">
                                        {label?.[0]?.toUpperCase()}
                                      </AvatarFallback>
                                    </Avatar>
                                    <span className="text-sm">{platform === "instagram" ? `@${label}` : label}</span>
                                  </div>
                                  <Checkbox
                                    data-testid={`page-checkbox-${platform}-${page.userPageTokenId}`}
                                    checked={isChecked}
                                    onClick={(e) => e.stopPropagation()}
                                    onCheckedChange={() => togglePageForPlatform(platform, page.userPageTokenId)}
                                  />
                                </div>
                              );
                            })
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sequential publish progress — replaces page list while publishing */}
          <AnimatePresence>
            {publishQueue.length > 0 && (
              <motion.div
                key="publish-queue"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
                style={{ overflow: "hidden" }}
              >
                <h4 className="text-sm font-medium mb-3">Publishing...</h4>
                <div className="space-y-2">
                  {publishQueue.map((item, idx) => (
                    <motion.div
                      key={idx}
                      data-testid={`publish-queue-item-${item.platform}-${idx}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06, duration: 0.2, ease: "easeOut" }}
                      className={cn(
                        "rounded-lg border transition-colors",
                        item.status === "publishing" && "border-primary/50 bg-primary/5",
                        item.status === "success" && "border-green-500/30 bg-green-500/5",
                        item.status === "failed" && "border-destructive/30 bg-destructive/5",
                        item.status === "pending" && "border-border bg-muted/20 opacity-50",
                      )}
                    >
                      <div className="flex items-center justify-between px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="relative shrink-0">
                            <Avatar className="h-7 w-7">
                              {item.avatarUrl && <AvatarImage src={item.avatarUrl} alt={item.label} />}
                              <AvatarFallback className="text-xs bg-muted">
                                {item.label?.[0]?.toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-background flex items-center justify-center">
                              {item.platform === "facebook" ? (
                                <FacebookLogo className="h-2.5 w-2.5" />
                              ) : item.platform === "instagram" ? (
                                <InstagramLogo className="h-2.5 w-2.5" />
                              ) : (
                                <TikTokLogo className="h-2.5 w-2.5" />
                              )}
                            </div>
                          </div>
                          <span className="text-sm font-medium">{item.label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {item.status === "publishing" && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                          {item.status === "success" && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            >
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                            </motion.div>
                          )}
                          {item.status === "failed" && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring", stiffness: 300, damping: 20 }}
                              className="flex items-center gap-2"
                            >
                              <XCircle className="h-4 w-4 text-destructive" />
                              <button
                                type="button"
                                data-testid={`retry-publish-${item.platform}-${idx}`}
                                onClick={() => handleRetry(idx)}
                                className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                              >
                                <RefreshCw className="h-3 w-3" />
                                Retry
                              </button>
                            </motion.div>
                          )}
                          {item.status === "pending" && (
                            <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30" />
                          )}
                        </div>
                      </div>
                      {item.status === "failed" && item.errorMessage && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="px-4 pb-2.5 -mt-1"
                        >
                          <p className="text-xs text-destructive">{item.errorMessage}</p>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <DialogFooter className="flex-col gap-3 sm:flex-col">
          <div className="flex gap-3 w-full">
            <Button variant="outline" className="flex-1" onClick={handleCancel} disabled={isPublishing}>
              Cancel
            </Button>
            <Button className="flex-1" disabled={isPublishDisabled || isPublishing} onClick={handlePublish}>
              {isPublishing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Publishing...
                </>
              ) : (
                "Publish Now"
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
