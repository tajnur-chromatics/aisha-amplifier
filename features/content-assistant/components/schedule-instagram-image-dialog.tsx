"use client";

import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateSchedule, useUpdateSchedule } from "@/features/scheduling/hooks/use-scheduling";
import { useConnectedPages } from "@/features/social/image-generator/hooks/use-custom-image-generator";
import type { ConnectedPage } from "@/features/social/image-generator/types";
import { Calendar, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import InstagramPreview from "./instagram-preview";
import { formatDateForBackend } from "@/utils/date";

interface ScheduleInstagramImageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customImageGeneratorId: number;
  initialCaption?: string;
  imageUrl?: string;
  onScheduleSuccess?: () => void;
  // Edit mode props
  scheduleId?: number;
  initialPlatform?: "instagram" | "facebook";
  initialPageId?: number;
  initialDateTime?: string;
}

export function ScheduleInstagramImageDialog({
  open,
  onOpenChange,
  customImageGeneratorId,
  initialCaption = "",
  imageUrl,
  onScheduleSuccess,
  scheduleId,
  initialPlatform = "instagram",
  initialPageId,
  initialDateTime,
}: ScheduleInstagramImageDialogProps) {
  const isEditMode = !!scheduleId;
  const [selectedPageId, setSelectedPageId] = useState<number | null>(initialPageId || null);
  const [caption, setCaption] = useState(initialCaption);
  const [selectedPlatform, setSelectedPlatform] = useState<
    "instagram" | "facebook"
  >(initialPlatform);
  const [scheduledDateTime, setScheduledDateTime] = useState<
    Date | undefined
  >(initialDateTime ? new Date(initialDateTime) : undefined);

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

  const handleSchedule = async () => {
    if (!selectedPageId || !scheduledDateTime) return;

    // Validate that the date is in the future
    if (scheduledDateTime <= new Date()) {
      return; // DateTimePicker should prevent this, but double-check
    }

    if (isEditMode && scheduleId) {
      // Update existing schedule using unified endpoint
      await updateMutation.mutateAsync({
        customGeneratorPublishSchedulerId: scheduleId,
        whenToPublish: formatDateForBackend(scheduledDateTime),
        platformToPublish: selectedPlatform,
        typeOfPost: "Image",
        customImageGeneratorId,
        userPageTokenId: selectedPageId,
      });
    } else {
      // Create new schedule
      await createMutation.mutateAsync({
        whenToPublish: formatDateForBackend(scheduledDateTime),
        platformToPublish: selectedPlatform,
        typeOfPost: "Image",
        customImageGeneratorId,
        userPageTokenId: selectedPageId,
      });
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

  // Filter pages based on selected platform
  const availablePages = activePages.filter((page: ConnectedPage) => {
    if (selectedPlatform === "instagram") {
      return page.instagramUserId && page.instagramUsername;
    }
    return true; // Facebook works with all pages
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 gap-0 max-w-[95vw] sm:max-w-[500px] md:max-w-5xl h-[90vh] flex flex-col">
        <div className="flex flex-row flex-1 overflow-hidden">
          {/* Left Column - Preview (Hidden on Mobile) */}
          <div className="hidden md:flex flex-1 overflow-y-auto bg-muted/30 p-6 border-r">
            <div className="max-w-[500px] mx-auto w-full">
              {imageUrl && (
                <InstagramPreview
                  imageUrl={imageUrl}
                  caption={caption}
                  customImageGeneratorId={customImageGeneratorId}
                />
              )}
            </div>
          </div>

          {/* Right Column - Form (Always Visible) */}
          <div className="w-full md:w-[450px] flex flex-col">
            <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
              <DialogTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {isEditMode ? "Edit Schedule" : "Schedule Instagram Image"}
              </DialogTitle>
              <DialogDescription>
                {isEditMode
                  ? "Update the scheduled date, time, and platform for this image."
                  : "Schedule this image to be published at a specific date and time."}
              </DialogDescription>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 min-h-0">
              {/* Date and Time Picker */}
              <div className="space-y-2">
                <Label>Schedule Date & Time</Label>
                <DateTimePicker
                  value={scheduledDateTime}
                  onChange={setScheduledDateTime}
                  minDate={new Date()}
                />
                <p className="text-xs text-muted-foreground">
                  All times are in your local timezone
                </p>
              </div>

              {/* Platform Selection */}
              <div className="space-y-2">
                <Label>Select Platform</Label>
                <RadioGroup
                  value={selectedPlatform}
                  onValueChange={(value) => {
                    setSelectedPlatform(value as "instagram" | "facebook");
                    setSelectedPageId(null); // Reset page selection when platform changes
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="instagram" id="platform-instagram" />
                    <Label
                      htmlFor="platform-instagram"
                      className="flex items-center gap-2 cursor-pointer font-normal"
                    >
                      <InstagramLogo className="w-4 h-4" />
                      Instagram
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="facebook" id="platform-facebook" />
                    <Label
                      htmlFor="platform-facebook"
                      className="flex items-center gap-2 cursor-pointer font-normal"
                    >
                      <FacebookLogo className="w-4 h-4" />
                      Facebook
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Page Selection */}
              <div className="space-y-2">
                <Label htmlFor="page-select">
                  Select{" "}
                  {selectedPlatform === "instagram" ? "Instagram" : "Facebook"}{" "}
                  Account
                </Label>
                {isLoadingPages ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : availablePages.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-sm text-muted-foreground">
                      {selectedPlatform === "instagram"
                        ? "No Instagram accounts found. Please connect an Instagram account first."
                        : "No active pages found. Please connect a page first."}
                    </p>
                  </div>
                ) : (
                  <Select
                    value={selectedPageId?.toString()}
                    onValueChange={(value) =>
                      setSelectedPageId(parseInt(value))
                    }
                  >
                    <SelectTrigger className="w-full" id="page-select">
                      <SelectValue
                        placeholder={`Select ${
                          selectedPlatform === "instagram"
                            ? "Instagram account"
                            : "Facebook page"
                        }`}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {availablePages.map((page: ConnectedPage) => (
                        <SelectItem
                          key={page.userPageTokenId}
                          value={page.userPageTokenId.toString()}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {selectedPlatform === "instagram"
                                ? `@${page.instagramUsername}`
                                : page.pageName}
                            </span>
                            {page.isActive && (
                              <Badge variant="outline" className="text-xs">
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

            <DialogFooter className="px-6 py-4 border-t shrink-0 bg-background">
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={scheduleMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSchedule}
                disabled={
                  !selectedPageId ||
                  !scheduledDateTime ||
                  scheduleMutation.isPending
                }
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
                    {isEditMode ? "Update Schedule" : "Schedule Image"}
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
