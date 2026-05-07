"use client";

import { isPast } from "date-fns";
import { CalendarClock, CheckCircle, Send, Trash2, TriangleAlert, X } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { usePublishInstantly, useUpdateAishaSchedulerStatus } from "@/features/aisha-scheduler/hooks";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { AishaSchedulerStatus } from "@/features/aisha-scheduler/types";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/utils/error";

interface DetailSheetFooterProps {
  post: AishaScheduler;
  onClose: () => void;
  onDelete: () => void;
  isDeleting: boolean;
  onReschedule: () => void;
  onStatusChangeSuccess?: () => void;
}

export function DetailSheetFooter({
  post,
  onClose,
  onDelete,
  isDeleting,
  onReschedule,
  onStatusChangeSuccess,
}: DetailSheetFooterProps) {
  const params = useParams();
  const brandId = params.brandId as string;
  const [showExpiredAlert, setShowExpiredAlert] = useState(false);

  const publishInstantly = usePublishInstantly();
  const updateStatus = useUpdateAishaSchedulerStatus();

  const isPublished = post?.status === AishaSchedulerStatus.Published;
  const isScheduled = post?.status === AishaSchedulerStatus.Scheduled;
  const isExpired = post?.whenToPublish ? isPast(new Date(post.whenToPublish)) : false;

  if (!post) return null;

  const isInstagram = post?.platform?.toLowerCase() === "instagram";

  if (isPublished) {
    if (isInstagram) return null;
    return (
      <div className="flex items-center gap-2 p-4 border-t border-border">
        <Button
          variant="ghost"
          className="flex-1 h-11 rounded-xl gap-2 bg-white dark:bg-accent border-0 text-red-500 font-semibold text-sm cursor-pointer"
          onClick={onDelete}
          disabled={isDeleting}
          data-testid="delete-published-post-button"
        >
          <Trash2 className="h-4 w-4" />
          {isDeleting ? "Deleting..." : "Delete Post"}
        </Button>
      </div>
    );
  }

  return (
    <>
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

      {(updateStatus.isError || publishInstantly.isError) && (
        <div className="px-4 pt-3">
          <Alert variant="destructive" className="rounded-xl">
            <TriangleAlert className="h-4 w-4" />
            <AlertDescription>
              {(() => {
                const msg = getErrorMessage(updateStatus.error ?? publishInstantly.error);
                const isDisconnected = msg.toLowerCase().includes("disconnected");
                return isDisconnected ? (
                  <>
                    {msg}
                    <Link
                      href={`/brands/${brandId}/settings?step=3`}
                      className="ml-1 inline-block underline font-semibold hover:opacity-80"
                    >
                      Go to Settings;
                    </Link>
                  </>
                ) : (
                  msg
                );
              })()}
            </AlertDescription>
          </Alert>
        </div>
      )}

      <div className="flex items-center gap-2 p-4 border-t border-border">
        {post.status !== AishaSchedulerStatus.Failed &&
          (isScheduled ? (
            <Button
              variant="ghost"
              className="flex-1 h-11 rounded-xl gap-2 bg-white dark:bg-accent border-0 text-red-500 font-semibold text-sm cursor-pointer"
              onClick={() => {
                updateStatus.reset();
                updateStatus.mutate(
                  {
                    bentoSchedulerId: post.bentoSchedulerId,
                    status: AishaSchedulerStatus.Draft,
                  },
                  { onSuccess: () => onStatusChangeSuccess?.() },
                );
              }}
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
                updateStatus.reset();
                updateStatus.mutate(
                  {
                    bentoSchedulerId: post.bentoSchedulerId,
                    status: AishaSchedulerStatus.Scheduled,
                  },
                  { onSuccess: () => onStatusChangeSuccess?.() },
                );
              }}
              disabled={updateStatus.isPending}
              data-testid="approve-draft-button"
            >
              <CheckCircle className="h-4 w-4" />
              {updateStatus.isPending ? "Approving..." : "Approve Draft"}
            </Button>
          ))}

        <Button
          variant="ghost"
          className={cn(
            "flex-1 h-11 rounded-xl gap-2 font-semibold text-sm cursor-pointer",
            showExpiredAlert
              ? "bg-info/10 text-info border border-info/30 ring-2 ring-info/20"
              : "bg-white dark:bg-accent border-0 text-info",
          )}
          onClick={() => {
            setShowExpiredAlert(false);
            onReschedule();
          }}
          data-testid="reschedule-post-button"
        >
          <CalendarClock className="h-4 w-4" />
          Reschedule Post
        </Button>
      </div>
      <div className="px-4 pb-4">
        <Button
          className="w-full h-11 rounded-xl gap-2 bg-linear-to-r from-red-400 to-red-500 hover:from-red-500 hover:to-red-600 font-semibold text-sm text-white cursor-pointer"
          onClick={() => {
            publishInstantly.reset();
            publishInstantly.mutate(
              {
                contentId: post.bentoAIContentId,
                platform: post.platform,
                userPageTokenId: post.userPageTokenId,
                bentoSchedulerId: post.bentoSchedulerId ?? null,
              },
              { onSuccess: () => onClose() },
            );
          }}
          disabled={publishInstantly.isPending}
          data-testid="publish-now-button"
        >
          <Send className="h-4 w-4" />
          {publishInstantly.isPending ? "Publishing..." : "Publish Now"}
        </Button>
      </div>
    </>
  );
}
