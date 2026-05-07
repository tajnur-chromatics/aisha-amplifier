"use client";

import { useState, useEffect } from "react";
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
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Loader2, Calendar as CalendarIcon } from "lucide-react";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { useCreateSchedule, useUpdateSchedule } from "@/features/scheduling/hooks/use-scheduling";
import { FacebookPostPreview } from "./facebook-post-preview";
import type { ConnectedPage } from "@/features/social-connections/facebook/types";
import { formatDateForBackend } from "@/utils/date";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface ScheduleFacebookPostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customPostGeneratorId: number;
  initialCaption?: string;
  onScheduleSuccess?: () => void;
  // Edit mode props
  scheduleId?: number;
  initialPageId?: number;
  initialDateTime?: string;
}

export function ScheduleFacebookPostDialog({
  open,
  onOpenChange,
  customPostGeneratorId,
  initialCaption = "",
  onScheduleSuccess,
  scheduleId,
  initialPageId,
  initialDateTime,
}: ScheduleFacebookPostDialogProps) {
  const isEditMode = !!scheduleId;
  const [selectedPageId, setSelectedPageId] = useState<number | null>(initialPageId || null);
  const [publishDate, setPublishDate] = useState<Date | undefined>(
    initialDateTime ? new Date(initialDateTime) : undefined
  );
  const [publishTime, setPublishTime] = useState<string>(() => {
    if (initialDateTime) {
      const date = new Date(initialDateTime);
      return `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;
    }
    return "";
  });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [caption, setCaption] = useState(initialCaption);

  const { data: pagesData, isLoading: isLoadingPages } = useConnectedPages();
  const createMutation = useCreateSchedule();
  const updateMutation = useUpdateSchedule();
  const scheduleMutation = isEditMode ? updateMutation : createMutation;

  // Reset form when dialog opens with new data
  useEffect(() => {
    if (open) {
      setSelectedPageId(initialPageId || null);
      if (initialDateTime) {
        const date = new Date(initialDateTime);
        setPublishDate(date);
        setPublishTime(`${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`);
      } else {
        setPublishDate(undefined);
        setPublishTime("");
      }
      setCaption(initialCaption);
    }
  }, [open, initialPageId, initialDateTime, initialCaption]);

  const handleSchedule = async () => {
    if (!selectedPageId || !publishDate || !publishTime) return;

    // Combine date and time
    const [hours, minutes] = publishTime.split(":");
    const combinedDateTime = new Date(publishDate);
    combinedDateTime.setHours(parseInt(hours, 10));
    combinedDateTime.setMinutes(parseInt(minutes, 10));
    combinedDateTime.setSeconds(0);

    // Validate that the date is in the future
    if (combinedDateTime <= new Date()) {
      return;
    }

    if (isEditMode && scheduleId) {
      // Update existing schedule using unified endpoint
      await updateMutation.mutateAsync({
        customGeneratorPublishSchedulerId: scheduleId,
        whenToPublish: formatDateForBackend(combinedDateTime),
        platformToPublish: "facebook",
        typeOfPost: "Post",
        customPostGeneratorId,
        userPageTokenId: selectedPageId,
      });
    } else {
      // Create new schedule
      await createMutation.mutateAsync({
        whenToPublish: formatDateForBackend(combinedDateTime),
        platformToPublish: "facebook",
        typeOfPost: "Post",
        customPostGeneratorId,
        userPageTokenId: selectedPageId,
      });
    }

    onOpenChange(false);
    setSelectedPageId(null);
    setPublishDate(undefined);
    setPublishTime("");
    setCaption(initialCaption);
    onScheduleSuccess?.();
  };

  const handleCancel = () => {
    onOpenChange(false);
    setSelectedPageId(null);
    setPublishDate(undefined);
    setPublishTime("");
    setCaption(initialCaption);
  };

  const activePages =
    pagesData?.filter((page: ConnectedPage) => page.isActive) || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 gap-0 max-w-[95vw] sm:max-w-[500px] md:max-w-5xl h-[90vh] flex flex-col">
        <div className="flex flex-row flex-1 overflow-hidden">
          {/* Left Column - Preview (Hidden on Mobile) */}
          <div className="hidden md:flex flex-1 overflow-y-auto bg-muted/30 p-6 border-r">
            <div className="max-w-[500px] mx-auto w-full">
              <FacebookPostPreview
                content={caption}
                customPostGeneratorId={customPostGeneratorId}
              />
            </div>
          </div>

          {/* Right Column - Form (Always Visible) */}
          <div className="w-full md:w-[450px] flex flex-col">
            <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
              <DialogTitle className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5" />
                {isEditMode ? "Edit Schedule" : "Schedule Facebook Post"}
              </DialogTitle>
              <DialogDescription>
                {isEditMode
                  ? "Update the scheduled date and time for this post."
                  : "Schedule this post to be published to Facebook at a specific date and time."}
              </DialogDescription>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5 min-h-0">
              {/* Date and Time Picker - Side by side like calendar */}
              <div className="flex gap-4">
                <div className="flex flex-col gap-2 flex-1">
                  <Label className="text-sm font-medium">Schedule Date</Label>
                  <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full h-9 justify-start text-left font-normal rounded-md",
                          !publishDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {publishDate ? format(publishDate, "PP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={publishDate}
                        onSelect={(date) => {
                          setPublishDate(date);
                          setCalendarOpen(false);
                        }}
                        disabled={{ before: new Date() }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="flex flex-col gap-2 flex-1">
                  <Label className="text-sm font-medium">Time</Label>
                  <Input
                    type="time"
                    value={publishTime}
                    onChange={(e) => setPublishTime(e.target.value)}
                    className="h-9"
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground -mt-3">
                All times are in your local timezone
              </p>

              {/* Facebook Page Selection */}
              <div className="space-y-2">
                <Label htmlFor="facebook-page">Select Facebook Page</Label>
                {isLoadingPages ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : activePages.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground text-sm">
                      No active Facebook pages found. Please connect a page
                      first.
                    </p>
                  </div>
                ) : (
                  <Select
                    value={selectedPageId?.toString()}
                    onValueChange={(value) =>
                      setSelectedPageId(parseInt(value))
                    }
                  >
                    <SelectTrigger className="w-full" id="facebook-page">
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
                  !publishDate ||
                  !publishTime ||
                  scheduleMutation.isPending
                }
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {scheduleMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditMode ? "Updating..." : "Scheduling..."}
                  </>
                ) : (
                  <>
                    <CalendarIcon className="h-4 w-4" />
                    {isEditMode ? "Update Schedule" : "Schedule Post"}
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
