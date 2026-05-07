"use client";

import { AishaContentType } from "@/features/aisha-ai-content/types";
import { CreateScheduleModal } from "@/features/aisha-scheduler/components/create-schedule-modal";
import { PublishDialog } from "@/features/content-assistant/components/publish-dialog";
import type { PostType } from "@/features/scheduling/types";
import { useUnscheduledContent } from "../hooks";
import type { ContentTypeFilter } from "../types";
import { EditPostModal } from "./edit-post-modal";
import { UnscheduledContentGrid } from "./unscheduled-content-grid";

const CONTENT_TYPE_TO_POST_TYPE: Record<AishaContentType, PostType> = {
  [AishaContentType.Text]: "Post",
  [AishaContentType.Image]: "Image",
  [AishaContentType.Video]: "Reel",
};

const CONTENT_TYPE_TO_PUBLISH_TYPE: Record<AishaContentType, "text" | "image" | "video"> = {
  [AishaContentType.Text]: "text",
  [AishaContentType.Image]: "image",
  [AishaContentType.Video]: "video",
};

interface UnscheduledContentContainerProps {
  selectedType: ContentTypeFilter;
}

export function UnscheduledContentContainer({ selectedType }: UnscheduledContentContainerProps) {
  const unscheduledContents = useUnscheduledContent({ selectedType });
  const scheduleTarget = unscheduledContents.scheduleTarget;
  const publishNowTarget = unscheduledContents.publishNowTarget;
  const mediaUrl = scheduleTarget?.mediaUrl || undefined;

  return (
    <>
      <UnscheduledContentGrid
        content={unscheduledContents.content}
        isLoading={unscheduledContents.isLoading}
        onSchedule={unscheduledContents.onSchedule}
        onPublishNow={unscheduledContents.onPublishNow}
        onEdit={unscheduledContents.onEdit}
        onDelete={unscheduledContents.onDelete}
        hasMore={unscheduledContents.hasMore}
        isLoadingMore={unscheduledContents.isLoadingMore}
        onLoadMore={unscheduledContents.onLoadMore}
      />

      <EditPostModal
        open={unscheduledContents.editTarget !== null}
        onOpenChange={(open) => !open && unscheduledContents.onEditClose()}
        bentoAIContentId={unscheduledContents.editTarget?.bentoAIContentId}
        caption={unscheduledContents.editTarget?.textContent}
        mediaUrl={unscheduledContents.editTarget?.mediaUrl}
        contentType={unscheduledContents.editTarget?.contentType}
        onSaveSuccess={unscheduledContents.onEditSaveSuccess}
      />

      <CreateScheduleModal
        open={scheduleTarget !== null}
        onOpenChange={(open) => !open && unscheduledContents.onScheduleClose()}
        postType={scheduleTarget ? CONTENT_TYPE_TO_POST_TYPE[scheduleTarget.contentType] : "Post"}
        caption={scheduleTarget?.textContent ?? ""}
        bentoAIContentId={scheduleTarget?.bentoAIContentId}
        imageUrl={scheduleTarget?.contentType === AishaContentType.Image ? mediaUrl : undefined}
        videoUrl={scheduleTarget?.contentType === AishaContentType.Video ? mediaUrl : undefined}
        onScheduleSuccess={unscheduledContents.onScheduleSuccess}
      />

      <PublishDialog
        open={publishNowTarget !== null}
        onOpenChange={(open) => !open && unscheduledContents.onPublishNowClose()}
        contentType={publishNowTarget ? CONTENT_TYPE_TO_PUBLISH_TYPE[publishNowTarget.contentType] : "text"}
        bentoAIContentId={publishNowTarget?.bentoAIContentId}
        onPublishSuccess={unscheduledContents.onPublishNowSuccess}
      />
    </>
  );
}
