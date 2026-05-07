"use client";

import { format } from "date-fns";
import { AlertCircle, ShieldAlert, TriangleAlert, X, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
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
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreateScheduleModal } from "@/features/aisha-scheduler/components/create-schedule-modal";
import { PUBLISH_FAILED_MESSAGE } from "@/features/aisha-scheduler/constants";
import {
  useAishaSchedulerById,
  useDeleteAishaScheduler,
  useDeletePublishedPost,
} from "@/features/aisha-scheduler/hooks";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { AishaContentType, AishaSchedulerStatus, parseSentimentAnalysis } from "@/features/aisha-scheduler/types";
import { PublishDialog } from "@/features/content-assistant/components/publish-dialog";
import { AishaRescheduleDialog } from "@/features/content-studio/components/aisha-reschedule-dialog";
import { ActivityType } from "@/features/dashboard/types";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { getErrorMessage } from "@/utils/error";
import { DetailSheetComments } from "./detail-sheet-comments";
import { DetailSheetFooter } from "./detail-sheet-footer";
import { DetailSheetHeader } from "./detail-sheet-header";
import { DetailSheetInsights } from "./detail-sheet-insights";
import { DetailSheetMedia } from "./detail-sheet-media";

interface SchedulerDetailSheetProps {
  schedulerId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleteSuccess?: (deletedId?: number) => void;
  onPostEdit?: (post: AishaScheduler) => void;
  initialData?: AishaScheduler;
  /** Activity type from the Daily Plan — drives the contextual banner */
  activityType?: number | null;
}

export function SchedulerDetailSheet({
  schedulerId,
  open,
  onOpenChange,
  onDeleteSuccess,
  onPostEdit,
  initialData,
  activityType,
}: SchedulerDetailSheetProps) {
  const [activeTab, setActiveTab] = useState("insights");
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [isPublishAgainOpen, setIsPublishAgainOpen] = useState(false);
  const [isScheduleAgainOpen, setIsScheduleAgainOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const params = useParams();
  const brandId = params.brandId as string;
  const { data: fetchedPost, isLoading, refetch } = useAishaSchedulerById(schedulerId);

  const deletePublishedPost = useDeletePublishedPost();
  const deleteScheduler = useDeleteAishaScheduler();
  const post = fetchedPost ?? initialData ?? null;

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setActiveTab("insights");
      setIsDeleteConfirmOpen(false);
      deletePublishedPost.reset();
      deleteScheduler.reset();
    }
    onOpenChange(isOpen);
  };

  const handleClose = () => onOpenChange(false);

  const platform = (post?.platform ?? "").toLowerCase();
  const isPublished = post?.status === AishaSchedulerStatus.Published;
  const isPublishedInstagram = isPublished && platform === "instagram";

  // Map AishaContentType to PublishDialog's ContentType ("text" | "image" | "video")
  const publishContentType =
    post?.content?.contentType === AishaContentType.Image
      ? "image"
      : post?.content?.contentType === AishaContentType.Video
        ? "video"
        : "text";

  // Map AishaContentType to CreateScheduleModal's PostType ("Image" | "Post" | "Reel")
  const schedulePostType =
    post?.content?.contentType === AishaContentType.Image
      ? "Image"
      : post?.content?.contentType === AishaContentType.Video
        ? "Reel"
        : "Post";

  // Contextual banner — from activityType (Daily Plan) or post status
  const banner = getContextBanner(activityType, post?.status);

  // Derive display data from post — defensive against null content
  const caption = post?.content?.textContent ?? "";
  const mediaUrl = post?.content?.mediaUrl ?? null;
  const sentimentJson = post?.content?.sentimentAnalysisJson
    ? parseSentimentAnalysis(post.content.sentimentAnalysisJson)
    : null;

  const scheduledDate = post?.whenToPublish ? parseBackendTimestamp(post.whenToPublish) : new Date();
  const dateString = post?.whenToPublish ? format(scheduledDate, "EEEE, MMMM d") : "";
  const utcOffset = post?.whenToPublish ? format(scheduledDate, "O").replace("GMT", "UTC") : "";
  const timeString = post?.whenToPublish ? `${format(scheduledDate, "h:mm a")} (${utcOffset})` : "";

  const handleDropdownDelete = () => {
    if (!post) return;
    setIsDeleteConfirmOpen(true);
  };

  // Handle confirmed delete from the dropdown (with confirmation)
  const handleConfirmedDelete = () => {
    if (!post) return;
    deletePublishedPost.reset();
    deleteScheduler.reset();
    if (isPublished) {
      deletePublishedPost.mutate(post.bentoSchedulerId, {
        onSuccess: () => {
          setIsDeleteConfirmOpen(false);
          onDeleteSuccess?.(post.bentoSchedulerId);
          handleClose();
        },
      });
    } else {
      deleteScheduler.mutate(post.bentoSchedulerId, {
        onSuccess: () => {
          setIsDeleteConfirmOpen(false);
          onDeleteSuccess?.(post.bentoSchedulerId);
          handleClose();
        },
      });
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent
          side="right"
          className="w-full max-w-[100vw] sm:max-w-125 p-0 gap-0 overflow-hidden bg-[#F6F6F6] dark:bg-accent [&>button]:hidden"
        >
          <SheetTitle className="sr-only">Post Details</SheetTitle>
          <SheetDescription className="sr-only">View post details and actions</SheetDescription>

          {isLoading && !post ? (
            <DetailSheetSkeleton />
          ) : post ? (
            <>
              <DetailSheetHeader
                post={post}
                onEdit={() => onPostEdit?.(post)}
                onDelete={handleDropdownDelete}
                onPublishAgain={() => setIsPublishAgainOpen(true)}
                onScheduleAgain={() => setIsScheduleAgainOpen(true)}
                showDelete={!isPublishedInstagram}
              />

              <div className="flex-1 overflow-auto p-4 space-y-3">
                {banner && (
                  <Alert
                    className={cn(
                      "rounded-xl border",
                      banner.variant === "destructive"
                        ? "bg-red-50 border-red-200 text-red-800 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-300"
                        : banner.variant === "warning"
                          ? "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-300"
                          : "bg-orange-50 border-orange-200 text-orange-800 dark:bg-orange-500/10 dark:border-orange-500/20 dark:text-orange-300",
                    )}
                  >
                    {banner.icon}
                    <AlertDescription className="text-sm font-medium wrap-break-word">
                      {(() => {
                        const message =
                          post?.status === AishaSchedulerStatus.Blocked && post?.error
                            ? post.error
                            : post?.status === AishaSchedulerStatus.Failed
                              ? PUBLISH_FAILED_MESSAGE
                              : banner.message;

                        const isDisconnected = message.toLowerCase().includes("disconnected");
                        console.log("isDisconnected", isDisconnected, message);
                        return isDisconnected ? (
                          <>
                            {message}
                            <Link
                              href={`/brands/${brandId}/settings?step=3`}
                              className="ml-1 inline-block underline font-semibold text-red-900 dark:text-red-200 hover:opacity-80"
                            >
                              Go to Settings
                            </Link>
                          </>
                        ) : (
                          message
                        );
                      })()}
                    </AlertDescription>
                  </Alert>
                )}

                <DetailSheetMedia caption={caption} mediaUrl={mediaUrl} contentType={post.content?.contentType} />

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="w-full bg-[#B1BFDA33] dark:bg-white/5 rounded-full p-1">
                    <TabsTrigger
                      value="insights"
                      className="rounded-full data-[state=active]:bg-white dark:data-[state=active]:bg-white/10 cursor-pointer"
                      data-testid="tab-post-insights"
                    >
                      Post Insights
                    </TabsTrigger>
                    <TabsTrigger
                      value="comments"
                      className="rounded-full data-[state=active]:bg-white dark:data-[state=active]:bg-white/10 cursor-pointer"
                      data-testid="tab-comments"
                    >
                      Comments
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="insights" className="space-y-3 mt-3">
                    <DetailSheetInsights
                      isPublished={isPublished}
                      dateString={dateString}
                      timeString={timeString}
                      postSentiment={post.content?.postSentiment}
                      aiConfidence={post.content?.engagementScore}
                      sentimentJson={sentimentJson}
                    />
                  </TabsContent>

                  <TabsContent value="comments" className="mt-3">
                    <DetailSheetComments
                      platform={platform}
                      platformUID={post.platformUID}
                      isPublished={isPublished}
                      enabled={open}
                    />
                  </TabsContent>
                </Tabs>
              </div>

              <DetailSheetFooter
                post={post}
                onClose={handleClose}
                onDelete={handleDropdownDelete}
                isDeleting={deletePublishedPost.isPending}
                onReschedule={() => setIsRescheduleOpen(true)}
                onStatusChangeSuccess={() => refetch()}
              />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
              <TriangleAlert className="h-10 w-10 opacity-50" />
              <p className="text-sm font-medium">Post not found</p>
              <p className="text-xs">It may have been deleted or is no longer available.</p>
              <SheetClose asChild>
                <button className="mt-2 px-4 py-2 text-sm font-medium rounded-lg bg-white dark:bg-accent hover:bg-gray-100 dark:hover:bg-muted/80 transition-colors cursor-pointer">
                  Close
                </button>
              </SheetClose>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Publish Again Dialog */}
      {post && post.status === AishaSchedulerStatus.Published && (
        <PublishDialog
          open={isPublishAgainOpen}
          onOpenChange={setIsPublishAgainOpen}
          contentType={publishContentType}
          bentoAIContentId={post.bentoAIContentId}
          onPublishSuccess={() => {
            setIsPublishAgainOpen(false);
            refetch();
          }}
        />
      )}

      {/* Schedule Again Dialog */}
      {post && post.status === AishaSchedulerStatus.Published && (
        <CreateScheduleModal
          open={isScheduleAgainOpen}
          onOpenChange={setIsScheduleAgainOpen}
          postType={schedulePostType}
          caption={caption}
          bentoAIContentId={post.bentoAIContentId}
          onScheduleSuccess={() => {
            setIsScheduleAgainOpen(false);
            refetch();
          }}
        />
      )}

      {/* Reschedule Dialog */}
      {post && (
        <AishaRescheduleDialog
          post={post}
          open={isRescheduleOpen}
          onOpenChange={setIsRescheduleOpen}
          onSuccess={() => refetch()}
        />
      )}

      {/* Delete Confirmation Dialog (for dropdown delete) */}
      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-500/20">
              <TriangleAlert className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <AlertDialogTitle className="text-center">Delete {isPublished ? "Published " : ""}Post?</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              {isPublished
                ? "This will permanently delete the post from the social platform. This action cannot be undone."
                : "This will permanently delete this scheduled post. This action cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {(deletePublishedPost.isError || deleteScheduler.isError) && (
            <Alert variant="destructive" className="rounded-xl max-h-24 overflow-y-auto wrap-anywhere">
              <TriangleAlert className="h-4 w-4" />
              <AlertDescription>{getErrorMessage(deletePublishedPost.error ?? deleteScheduler.error)}</AlertDescription>
            </Alert>
          )}
          <AlertDialogFooter className="sm:justify-center gap-2">
            <AlertDialogCancel disabled={deletePublishedPost.isPending || deleteScheduler.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleConfirmedDelete();
              }}
              disabled={deletePublishedPost.isPending || deleteScheduler.isPending}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deletePublishedPost.isPending || deleteScheduler.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/**
 * Contextual banner logic for flagged posts.
 *
 * Two data sources, checked in priority order:
 *
 * 1. `activityType` — passed from the AI Daily Plan when the user clicks "Review".
 *    Maps to ActivityType enum in features/dashboard/types (values from the
 *    /api/Dashboard/upcoming-ai-activity endpoint). More specific than post status
 *    because it distinguishes "approval pending" (Draft that needs review) from a
 *    normal Draft.
 *
 * 2. `AishaSchedulerStatus` — from the scheduler's own data (GET /AishaScheduler/{id}).
 *    Used as fallback when the sheet is opened from Content Studio or via direct URL,
 *    where no activityType context is available. Only fires for Blocked (4) and
 *    Failed (5) statuses.
 *
 * If neither source matches, no banner is shown (normal scheduled/draft/published post).
 */
interface ContextBanner {
  icon: React.ReactNode;
  message: string;
  variant: "destructive" | "warning" | "info";
}

function getContextBanner(activityType?: number | null, status?: AishaSchedulerStatus): ContextBanner | null {
  // Source 1: Activity type from Daily Plan (more specific — knows "why")
  if (activityType === ActivityType.PostGuardrailBlocked) {
    return {
      icon: <ShieldAlert className="h-4 w-4" />,
      message: "This post was flagged by safety guardrails. Review the content before approving.",
      variant: "destructive",
    };
  }
  if (activityType === ActivityType.PostPublishFailed) {
    return {
      icon: <XCircle className="h-4 w-4" />,
      message: "This post failed to publish. Check the content and try again.",
      variant: "destructive",
    };
  }
  if (activityType === ActivityType.PostApprovalPending) {
    return {
      icon: <AlertCircle className="h-4 w-4" />,
      message: "This post is pending your approval. Review and approve or edit before the scheduled time.",
      variant: "warning",
    };
  }

  // Source 2: Scheduler status (fallback — works from Content Studio, direct URLs)
  if (status === AishaSchedulerStatus.Blocked) {
    return {
      icon: <ShieldAlert className="h-4 w-4" />,
      message: "This post was blocked by safety guardrails. Review the content before approving.",
      variant: "destructive",
    };
  }
  if (status === AishaSchedulerStatus.Failed) {
    return {
      icon: <XCircle className="h-4 w-4" />,
      message: "This post failed to publish. Check the content and try again.",
      variant: "destructive",
    };
  }

  return null;
}

function DetailSheetSkeleton() {
  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-3 border-b border-[#e5e5ec] dark:border-border">
        <div className="flex items-center gap-2">
          <Skeleton className="h-10 w-10 rounded-full shrink-0" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-28" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-12" />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-10 w-10 rounded-full" />
          <SheetClose asChild>
            <button className="h-10 w-10 rounded-full bg-white dark:bg-accent flex items-center justify-center transition-colors cursor-pointer text-muted-foreground hover:text-foreground hover:bg-gray-200 dark:hover:bg-muted/80">
              <X className="h-5 w-5" />
            </button>
          </SheetClose>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 space-y-3">
        {/* Caption */}
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-3/5" />
        </div>

        {/* Media preview */}
        <Skeleton className="w-full h-52 rounded-lg" />

        {/* Tabs — render static triggers */}
        <div className="w-full">
          <div className="w-full bg-[#B1BFDA33] dark:bg-white/5 rounded-full p-1 flex">
            <div className="flex-1 text-center py-1.5 text-sm font-medium rounded-full bg-white dark:bg-white/10">
              Post Insights
            </div>
            <div className="flex-1 text-center py-1.5 text-sm font-medium rounded-full text-muted-foreground">
              Comments
            </div>
          </div>
        </div>

        {/* Insight cards */}
        <div className="space-y-3 mt-3">
          <Skeleton className="h-20 w-full rounded-xl" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-[#e5e5ec] dark:border-border">
        <div className="flex gap-2">
          <Skeleton className="h-10 flex-1 rounded-lg" />
          <Skeleton className="h-10 flex-1 rounded-lg" />
        </div>
      </div>
    </>
  );
}
