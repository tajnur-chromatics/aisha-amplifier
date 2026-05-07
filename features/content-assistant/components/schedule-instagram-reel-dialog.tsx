"use client";

import { Calendar, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateSchedule, useUpdateSchedule } from "@/features/scheduling/hooks/use-scheduling";
import { useConnectedPages } from "@/features/social/reel-generator/hooks/use-custom-reel-generator";
import type { ConnectedPage } from "@/features/social/reel-generator/types";
import { getTikTokConnectionStatus } from "@/features/social-connections/tiktok/services/tiktok-auth.service";
import type { TikTokConnectionStatus } from "@/features/social-connections/tiktok/types";
import { formatDateForBackend } from "@/utils/date";
import InstagramReelPreview from "./instagram-reel-preview";

interface ScheduleInstagramReelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customReelGeneratorId: number;
  initialCaption?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  onScheduleSuccess?: () => void;
  // Edit mode props
  scheduleId?: number;
  initialPlatform?: "instagram" | "facebook" | "tiktok";
  initialPageId?: number;
  initialTikTokTokenId?: number;
  initialDateTime?: string;
}

export function ScheduleInstagramReelDialog({
  open,
  onOpenChange,
  customReelGeneratorId,
  initialCaption = "",
  videoUrl,
  thumbnailUrl,
  onScheduleSuccess,
  scheduleId,
  initialPlatform = "instagram",
  initialPageId,
  initialTikTokTokenId,
  initialDateTime,
}: ScheduleInstagramReelDialogProps) {
  const isEditMode = !!scheduleId;
  const [selectedPageId, setSelectedPageId] = useState<number | null>(initialPageId || null);
  const [caption, setCaption] = useState(initialCaption);
  const [selectedPlatform, setSelectedPlatform] = useState<"instagram" | "facebook" | "tiktok">(initialPlatform);
  const [scheduledDateTime, setScheduledDateTime] = useState<Date | undefined>(
    initialDateTime ? new Date(initialDateTime) : undefined,
  );
  const [tiktokStatus, setTiktokStatus] = useState<TikTokConnectionStatus>({
    isConnected: false,
    userTikTokTokenId: initialTikTokTokenId,
  });
  const [isLoadingTikTok, setIsLoadingTikTok] = useState(false);

  const { data: pages, isLoading: isLoadingPages } = useConnectedPages();
  const createMutation = useCreateSchedule();
  const updateMutation = useUpdateSchedule();
  const scheduleMutation = isEditMode ? updateMutation : createMutation;

  // Reset form when dialog opens with new data
  useEffect(() => {
    if (open) {
      setSelectedPageId(initialPageId || null);
      setSelectedPlatform(initialPlatform);
      setScheduledDateTime(initialDateTime ? new Date(initialDateTime) : undefined);
      setCaption(initialCaption);
    }
  }, [open, initialPageId, initialPlatform, initialDateTime, initialCaption]);

  // Fetch TikTok connection status when dialog opens
  useEffect(() => {
    if (open) {
      setIsLoadingTikTok(true);
      getTikTokConnectionStatus()
        .then((status) => {
          setTiktokStatus(status);
        })
        .catch(() => {
          setTiktokStatus({
            isConnected: false,
            userTikTokTokenId: initialTikTokTokenId,
          });
        })
        .finally(() => {
          setIsLoadingTikTok(false);
        });
    }
  }, [open, initialTikTokTokenId]);

  const handleSchedule = async () => {
    if (!scheduledDateTime) return;

    // Validate that the date is in the future
    if (scheduledDateTime <= new Date()) {
      return; // DateTimePicker should prevent this, but double-check
    }

    if (isEditMode && scheduleId) {
      // Update existing schedule using unified endpoint
      if (selectedPlatform === "tiktok") {
        if (!tiktokStatus.userTikTokTokenId) return;

        await updateMutation.mutateAsync({
          customGeneratorPublishSchedulerId: scheduleId,
          whenToPublish: formatDateForBackend(scheduledDateTime),
          platformToPublish: "tiktok",
          typeOfPost: "Reel",
          customReelGeneratorId,
          userTikTokTokenId: tiktokStatus.userTikTokTokenId,
        });
      } else {
        if (!selectedPageId) return;

        await updateMutation.mutateAsync({
          customGeneratorPublishSchedulerId: scheduleId,
          whenToPublish: formatDateForBackend(scheduledDateTime),
          platformToPublish: selectedPlatform as "instagram" | "facebook",
          typeOfPost: "Reel",
          customReelGeneratorId,
          userPageTokenId: selectedPageId,
        });
      }
    } else {
      // Create new schedule
      if (selectedPlatform === "tiktok") {
        if (!tiktokStatus.userTikTokTokenId) return;

        await createMutation.mutateAsync({
          whenToPublish: formatDateForBackend(scheduledDateTime),
          platformToPublish: "tiktok",
          typeOfPost: "Reel",
          customReelGeneratorId,
          userTikTokTokenId: tiktokStatus.userTikTokTokenId,
        });
      } else {
        if (!selectedPageId) return;

        await createMutation.mutateAsync({
          whenToPublish: formatDateForBackend(scheduledDateTime),
          platformToPublish: selectedPlatform,
          typeOfPost: "Reel",
          customReelGeneratorId,
          userPageTokenId: selectedPageId,
        });
      }
    }

    onOpenChange(false);
    // Reset form
    setSelectedPageId(null);
    setCaption(initialCaption);
    setSelectedPlatform("instagram");
    setScheduledDateTime(undefined);
    onScheduleSuccess?.();
  };

  const handleCancel = () => {
    onOpenChange(false);
    // Reset form
    setSelectedPageId(null);
    setCaption(initialCaption);
    setSelectedPlatform("instagram");
    setScheduledDateTime(undefined);
  };

  const activePages = pages?.filter((page) => page.isActive) || [];
  const hasTikTok = tiktokStatus.isConnected;
  const isLoadingConnections = isLoadingPages || isLoadingTikTok;

  // Filter pages based on selected platform
  const availablePages = activePages.filter((page: ConnectedPage) => {
    if (selectedPlatform === "instagram") {
      return page.instagramUserId && page.instagramUsername;
    }
    return page.loginMethod !== "instagram";
  });

  // Determine if schedule button should be disabled
  const isScheduleDisabled =
    !scheduledDateTime || scheduleMutation.isPending || (selectedPlatform !== "tiktok" && !selectedPageId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 gap-0 max-w-[95vw] sm:max-w-[500px] md:max-w-5xl h-[90vh] flex flex-col">
        <div className="flex flex-row flex-1 overflow-hidden">
          {/* Left Column - Preview (Hidden on Mobile) */}
          <div className="hidden md:flex flex-1 overflow-y-auto bg-muted/30 p-6 border-r">
            <div className="max-w-[500px] mx-auto w-full">
              {videoUrl && (
                <InstagramReelPreview
                  videoUrl={videoUrl}
                  thumbnailUrl={thumbnailUrl}
                  caption={caption}
                  customReelGeneratorId={customReelGeneratorId}
                />
              )}
            </div>
          </div>

          {/* Right Column - Form (Always Visible) */}
          <div className="w-full md:w-[450px] flex flex-col">
            <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
              <DialogTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {isEditMode ? "Edit Schedule" : "Schedule Reel"}
              </DialogTitle>
              <DialogDescription>
                {isEditMode
                  ? "Update the scheduled date, time, and platform for this reel."
                  : "Schedule this reel to be published at a specific date and time."}
              </DialogDescription>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 min-h-0">
              {/* Date and Time Picker */}
              <div className="space-y-2">
                <Label>Schedule Date & Time</Label>
                <DateTimePicker value={scheduledDateTime} onChange={setScheduledDateTime} minDate={new Date()} />
                <p className="text-xs text-muted-foreground">All times are in your local timezone</p>
              </div>

              {/* Platform Selection */}
              <div className="space-y-2">
                <Label>Select Platform</Label>
                {isLoadingConnections ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <RadioGroup
                    value={selectedPlatform}
                    onValueChange={(value) => {
                      setSelectedPlatform(value as "instagram" | "facebook" | "tiktok");
                      setSelectedPageId(null); // Reset page selection when platform changes
                    }}
                  >
                    {/* Instagram */}
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="instagram"
                          id="platform-instagram"
                          disabled={!activePages.some((p) => p.instagramUserId && p.instagramUsername)}
                        />
                        <Label
                          htmlFor="platform-instagram"
                          className="flex items-center gap-2 cursor-pointer font-normal"
                        >
                          <InstagramLogo className="w-4 h-4" />
                          Instagram
                        </Label>
                      </div>
                      {!activePages.some((p) => p.instagramUserId && p.instagramUsername) && (
                        <p className="text-xs text-muted-foreground ml-6">
                          <Link href="/social-studio/facebook-instagram" className="text-blue-500 hover:underline">
                            Connect Instagram Account
                          </Link>{" "}
                          to schedule
                        </p>
                      )}
                    </div>

                    {/* Facebook */}
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="facebook" id="platform-facebook" disabled={activePages.length === 0} />
                        <Label
                          htmlFor="platform-facebook"
                          className="flex items-center gap-2 cursor-pointer font-normal"
                        >
                          <FacebookLogo className="w-4 h-4" />
                          Facebook
                        </Label>
                      </div>
                      {activePages.length === 0 && (
                        <p className="text-xs text-muted-foreground ml-6">
                          <Link href="/social-studio/facebook-instagram" className="text-blue-500 hover:underline">
                            Connect Facebook Page
                          </Link>{" "}
                          to schedule
                        </p>
                      )}
                    </div>

                    {/* TikTok */}
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="tiktok" id="platform-tiktok" disabled={!hasTikTok} />
                        <Label htmlFor="platform-tiktok" className="flex items-center gap-2 cursor-pointer font-normal">
                          <TikTokLogo className="w-4 h-4" />
                          TikTok
                        </Label>
                      </div>
                      {!hasTikTok && (
                        <p className="text-xs text-muted-foreground ml-6">
                          <Link href="/social-studio/tiktok" className="text-blue-500 hover:underline">
                            Connect TikTok Account
                          </Link>{" "}
                          to schedule
                        </p>
                      )}
                    </div>
                  </RadioGroup>
                )}
              </div>

              {/* Account Selection (for Instagram/Facebook) */}
              {selectedPlatform !== "tiktok" && (
                <div className="space-y-2">
                  <Label htmlFor="account-select">
                    Select {selectedPlatform === "instagram" ? "Instagram" : "Facebook"} Account
                  </Label>
                  {isLoadingPages ? (
                    <div className="flex items-center justify-center py-6">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : availablePages.length === 0 ? (
                    <div className="text-center py-6">
                      <p className="text-sm text-muted-foreground">
                        {selectedPlatform === "instagram" ? "No Instagram accounts found." : "No Facebook pages found."}
                      </p>
                    </div>
                  ) : (
                    <Select
                      value={selectedPageId?.toString()}
                      onValueChange={(value) => setSelectedPageId(parseInt(value))}
                    >
                      <SelectTrigger className="w-full" id="account-select">
                        <SelectValue
                          placeholder={`Select ${
                            selectedPlatform === "instagram" ? "Instagram account" : "Facebook page"
                          }`}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {availablePages.map((page: ConnectedPage) => (
                          <SelectItem key={page.userPageTokenId} value={page.userPageTokenId.toString()}>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">
                                {selectedPlatform === "instagram" ? `@${page.instagramUsername}` : page.pageName}
                              </span>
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
              )}

              {/* TikTok Account Display */}
              {selectedPlatform === "tiktok" && hasTikTok && tiktokStatus.displayName && (
                <div className="space-y-2">
                  <Label>TikTok Account</Label>
                  <div className="flex items-center gap-2 p-3 border rounded-md bg-muted/50">
                    {tiktokStatus.avatarUrl && (
                      <Image
                        src={tiktokStatus.avatarUrl}
                        alt={tiktokStatus.displayName}
                        width={32}
                        height={32}
                        className="w-8 h-8 rounded-full"
                      />
                    )}
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{tiktokStatus.displayName}</span>
                      <Badge variant="secondary" className="text-xs">
                        Connected
                      </Badge>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="px-6 py-4 border-t shrink-0 bg-background">
              <Button variant="outline" onClick={handleCancel} disabled={scheduleMutation.isPending}>
                Cancel
              </Button>
              <Button
                onClick={handleSchedule}
                disabled={isScheduleDisabled}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
              >
                {scheduleMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditMode ? "Updating..." : "Scheduling..."}
                  </>
                ) : (
                  <>
                    <Calendar className="h-4 w-4" />
                    {isEditMode ? "Update Schedule" : "Schedule Reel"}
                  </>
                )}
              </Button>
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
