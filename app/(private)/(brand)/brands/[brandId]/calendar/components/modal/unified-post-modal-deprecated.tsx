// Reason for Deprecation
// this modal has been used by scheduler-detail-sheet.tsx .
// Both were same, but there were changes in the design a bit

"use client";

import { isPast } from "date-fns";
import {
  AlertCircle,
  Calendar,
  CalendarClock,
  CheckCircle,
  Loader2,
  MoreVertical,
  PencilLine,
  Send,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RescheduleDialog } from "@/app/(private)/(brand)/brands/[brandId]/calendar/components/reschedule-dialog";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useDeleteAishaScheduler,
  useDeletePublishedPost,
  useUpdateAishaSchedulerStatus,
} from "@/features/aisha-scheduler/hooks";
import { usePublishInstantly } from "@/features/aisha-scheduler/hooks/use-publish-instantly";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import {
  AishaSchedulerStatus,
  getPostTypeLabel,
  isAishaPublished,
  normalizePlatform,
} from "@/features/aisha-scheduler/types";
import { PLATFORM_COLORS } from "@/features/calendar/types";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/utils/error";
import { CommentsSection } from "./comments-section-deprecated";
import { PostInsightsTab } from "./post-insights-tab-deprecated";
import { PostMediaPreview } from "./post-media-preview-deprecated";

// ─── Constants ─────────────────────────────────────────────────────────────────

const PLATFORM_LOGOS: Record<string, React.ComponentType<{ className?: string }>> = {
  instagram: InstagramLogo,
  facebook: FacebookLogo,
  tiktok: TikTokLogo,
};

// ─── Types ─────────────────────────────────────────────────────────────────────

interface UnifiedPostModalProps {
  schedule: AishaScheduler | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function UnifiedPostModal({ schedule, open, onOpenChange }: UnifiedPostModalProps) {
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [editPost, setEditPost] = useState<AishaScheduler | null>(null);
  const [activeTab, setActiveTab] = useState<"insights" | "comments">("insights");
  const [showExpiredAlert, setShowExpiredAlert] = useState(false);
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);

  // Sync default tab to schedule status
  useEffect(() => {
    if (schedule) {
      setActiveTab(isAishaPublished(schedule.status) ? "comments" : "insights");
    }
  }, [schedule]);

  // Aisha hooks
  const deleteMutation = useDeleteAishaScheduler();
  const deletePublishedMutation = useDeletePublishedPost();
  const publishMutation = usePublishInstantly();
  const updateStatus = useUpdateAishaSchedulerStatus();

  if (!schedule) return null;

  const platform = normalizePlatform(schedule.platform);
  const isPublished = isAishaPublished(schedule.status);
  const isScheduled = schedule.status === AishaSchedulerStatus.Scheduled;
  const isExpired = isPast(new Date(schedule.whenToPublish));
  const isPublishedInstagram = isPublished && platform === "instagram";
  const PlatformLogo = PLATFORM_LOGOS[platform];
  const colors = PLATFORM_COLORS[platform] || PLATFORM_COLORS.instagram;
  const accountName = schedule.platformSpecificName || "Account";
  const accountInitial = accountName.charAt(0).toUpperCase() || platform.charAt(0).toUpperCase();

  // Display username (Instagram prepends @)
  const displayUsername = platform === "instagram" && !accountName.startsWith("@") ? `@${accountName}` : accountName;

  // Platform-specific comment config
  const supportsCriticalReview = platform === "facebook" || platform === "instagram";
  const useBubbleStyle = platform === "facebook";

  // ─── Handlers ──────────────────────────────────────────────────────────────

  const handlePublishNow = async () => {
    const contentId = schedule.bentoAIContentId;
    const pageTokenId = schedule.userPageTokenId;

    if (!contentId) {
      toast.error("No content ID found for this schedule");
      return;
    }
    if (!pageTokenId) {
      toast.error("No account configured for this schedule");
      return;
    }

    setIsPublishing(true);

    try {
      await publishMutation.mutateAsync({
        contentId,
        platform: schedule.platform,
        userPageTokenId: pageTokenId,
        bentoSchedulerId: schedule.bentoSchedulerId ?? null,
      });
      setPublishDialogOpen(false);
      onOpenChange(false);
    } catch (error) {
      console.error("Publish error:", error);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleConfirmDelete = () => {
    setDeleteError(null);

    const mutation = isPublished ? deletePublishedMutation : deleteMutation;

    mutation.mutate(schedule.bentoSchedulerId, {
      onSuccess: () => {
        setDeleteDialogOpen(false);
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        const errorMessage = getErrorMessage(error);
        setDeleteError(errorMessage);
      },
    });
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) setShowExpiredAlert(false);
    onOpenChange(isOpen);
  };

  const isDeleting = deleteMutation.isPending || deletePublishedMutation.isPending;

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="w-full max-w-[100vw] sm:max-w-125 p-0 gap-0 overflow-hidden bg-[#F6F6F6] dark:bg-accent [&>button]:hidden"
      >
        <SheetTitle className="sr-only">Post Preview</SheetTitle>
        <SheetDescription className="sr-only">Preview post details, insights and comments</SheetDescription>

        {/* ─── Header ─── */}
        <div className="flex items-center justify-between p-3.5 border-b border-border">
          <div className="flex items-center gap-2">
            {/* Brand avatar with platform badge */}
            <div className="relative h-11 w-11 shrink-0">
              <Avatar className="h-11 w-11">
                <AvatarImage src={schedule.platformSpecificprofilePic ?? undefined} alt={accountName} />
                <AvatarFallback className={cn("text-sm font-semibold text-white", colors.accent)}>
                  {accountInitial}
                </AvatarFallback>
              </Avatar>
              <div className="absolute bottom-0.5 right-0.5 h-4 w-4 rounded-full bg-background flex items-center justify-center shadow-sm">
                {PlatformLogo && <PlatformLogo className="h-2.5 w-2.5" />}
              </div>
            </div>

            {/* Brand info */}
            <div className="flex flex-col gap-1">
              <p className="text-xl font-semibold leading-none">{accountName}</p>
              <span className="text-xs text-primary font-medium">{getPostTypeLabel(schedule.content.contentType)}</span>
            </div>
          </div>

          {/* Status + close */}
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full bg-background dark:bg-accent text-sm font-semibold text-primary">
              <Calendar className="h-3.5 w-3.5" />
              {isPublished ? "Published" : "Scheduled"}
            </span>
            <SheetClose asChild>
              <button className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-background dark:bg-accent flex items-center justify-center hover:bg-muted transition-colors cursor-pointer">
                <X className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
              </button>
            </SheetClose>
          </div>
        </div>

        {/* ─── Scrollable content ─── */}
        <div className="flex-1 overflow-auto p-4 space-y-3">
          {/* Media preview */}
          <PostMediaPreview schedule={schedule} />

          {/* ─── Tabs: Insights | Comments ─── */}
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "insights" | "comments")} className="w-full">
            <TabsList className="w-full grid grid-cols-2 bg-zinc-200 dark:bg-zinc-900">
              <TabsTrigger value="insights">Post Insights</TabsTrigger>
              <TabsTrigger value="comments">Comments</TabsTrigger>
            </TabsList>

            <TabsContent value="insights" className="mt-3">
              <PostInsightsTab schedule={schedule} />
            </TabsContent>

            <TabsContent value="comments" className="mt-3">
              <CommentsSection
                platform={platform as "facebook" | "instagram" | "tiktok"}
                postId={schedule.platformUID}
                isOpen={open && activeTab === "comments"}
                displayUsername={displayUsername}
                userInitial={accountInitial}
                supportsCriticalReview={supportsCriticalReview}
                useBubbleStyle={useBubbleStyle}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* ─── Footer actions ─── */}
        {!isPublished ? (
          <>
            {/* Expired schedule alert — shown after user clicks Approve Draft */}
            {showExpiredAlert && (
              <div className="px-4 pt-3">
                <Alert variant="warning" className="rounded-xl">
                  <TriangleAlert className="h-4 w-4" />
                  <AlertDescription>
                    The scheduled date has passed. Please reschedule to a future date before approving.
                  </AlertDescription>
                </Alert>
              </div>
            )}

            <div className="flex items-center gap-2 p-4 border-t border-border">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11 shrink-0 rounded-xl bg-white dark:bg-accent border-0 cursor-pointer"
                  >
                    <MoreVertical className="h-5 w-5 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-40">
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditPost(schedule);
                    }}
                  >
                    <PencilLine className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  {!isPublishedInstagram && (
                    <DropdownMenuItem
                      onClick={() => setDeleteDialogOpen(true)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {isScheduled ? (
                <Button
                  variant="ghost"
                  className="flex-1 h-11 rounded-xl gap-2 bg-white dark:bg-accent border-0 text-red-500 font-semibold text-sm cursor-pointer"
                  onClick={() =>
                    updateStatus.mutate(
                      {
                        bentoSchedulerId: schedule.bentoSchedulerId,
                        status: AishaSchedulerStatus.Draft,
                      },
                      { onSuccess: () => onOpenChange(false) },
                    )
                  }
                  disabled={updateStatus.isPending}
                  data-testid="cancel-schedule-button"
                >
                  <X className="h-4 w-4" />
                  {updateStatus.isPending ? "Cancelling..." : "Cancel Schedule"}
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  className="flex-1 h-11 rounded-xl gap-2 bg-white dark:bg-accent border-0 text-green-600 dark:text-green-400 font-semibold text-sm cursor-pointer"
                  onClick={() => {
                    if (isExpired) {
                      setShowExpiredAlert(true);
                      return;
                    }
                    updateStatus.mutate(
                      {
                        bentoSchedulerId: schedule.bentoSchedulerId,
                        status: AishaSchedulerStatus.Scheduled,
                      },
                      { onSuccess: () => onOpenChange(false) },
                    );
                  }}
                  disabled={updateStatus.isPending}
                  data-testid="approve-draft-button"
                >
                  <CheckCircle className="h-4 w-4" />
                  {updateStatus.isPending ? "Approving..." : "Approve Draft"}
                </Button>
              )}

              <Button
                variant="ghost"
                className={cn(
                  "flex-1 h-11 rounded-xl gap-2 font-semibold text-sm cursor-pointer",
                  showExpiredAlert
                    ? "bg-info/10 text-info border border-info/30 ring-2 ring-info/20"
                    : "bg-white dark:bg-accent border-0 text-primary",
                )}
                onClick={() => {
                  setShowExpiredAlert(false);
                  setRescheduleOpen(true);
                }}
              >
                <CalendarClock className="h-4 w-4" />
                Reschedule
              </Button>
              <Button
                className="flex-1 h-11 rounded-xl gap-2 font-semibold text-sm text-white cursor-pointer"
                onClick={() => setPublishDialogOpen(true)}
                disabled={isPublishing}
              >
                {isPublishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {isPublishing ? "Publishing..." : "Publish Now"}
              </Button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2 p-4 border-t border-border">
            <Button onClick={() => setDeleteDialogOpen(true)} className="w-full">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </div>
        )}

        {/* ─── Dialogs ─── */}

        {/* Reschedule Dialog */}
        <RescheduleDialog
          schedule={schedule}
          open={rescheduleOpen}
          onOpenChange={setRescheduleOpen}
          onRescheduleSuccess={() => onOpenChange(false)}
        />

        {/* Edit Post Modal */}
        <EditPostModal post={editPost} open={!!editPost} onOpenChange={(open) => !open && setEditPost(null)} />

        {/* Publish Confirmation */}
        <AlertDialog open={publishDialogOpen} onOpenChange={setPublishDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Publish Now?</AlertDialogTitle>
              <AlertDialogDescription>
                This will immediately publish the post to {platform.charAt(0).toUpperCase() + platform.slice(1)}. This
                action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPublishing}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handlePublishNow} disabled={isPublishing}>
                {isPublishing ? "Publishing..." : "Publish"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete Confirmation */}
        <AlertDialog
          open={deleteDialogOpen}
          onOpenChange={(open) => {
            if (!open && !isDeleting) {
              setDeleteError(null);
            }
            setDeleteDialogOpen(open);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the post.
              </AlertDialogDescription>
            </AlertDialogHeader>

            {deleteError && (
              <Alert variant="destructive" className="mt-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{deleteError}</AlertDescription>
              </Alert>
            )}

            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SheetContent>
    </Sheet>
  );
}
