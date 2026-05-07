"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useAishaAIContents, useDeleteAishaAIContent } from "@/features/aisha-ai-content/hooks";
import type { AishaAIContent } from "@/features/aisha-ai-content/types";
import { AishaContentType } from "@/features/aisha-ai-content/types";
import type { ContentTypeFilter } from "../types";
import { useAccumulatedPages } from "./use-accumulated-pages";

const CONTENT_TYPE_MAP: Record<ContentTypeFilter, AishaContentType | undefined> = {
  all: undefined,
  post: AishaContentType.Text,
  image: AishaContentType.Image,
  reel: AishaContentType.Video,
};

const getContentId = (c: AishaAIContent) => c.bentoAIContentId;

interface UseUnscheduledContentOptions {
  selectedType: ContentTypeFilter;
}

export function useUnscheduledContent({ selectedType }: UseUnscheduledContentOptions) {
  const source = useAishaAIContents(true, 0);
  const deleteMutation = useDeleteAishaAIContent();

  const { items, hasMore, isInitialLoading, isLoadingMore, loadMore, removeItem, updateItem } = useAccumulatedPages({
    source: {
      data: source.data ?? [],
      pagination: source.pagination,
      isLoading: source.isLoading,
      handlePageChange: source.handlePageChange,
    },
    getItemId: getContentId,
    resetKey: false,
  });

  const filteredContent = useMemo(() => {
    const targetType = CONTENT_TYPE_MAP[selectedType];
    if (targetType === undefined) return items;
    return items.filter((item) => item.contentType === targetType);
  }, [items, selectedType]);

  // Edit modal state
  const [editTarget, setEditTarget] = useState<AishaAIContent | null>(null);
  const editTargetRef = useRef(editTarget);
  editTargetRef.current = editTarget;

  const onEdit = useCallback((content: AishaAIContent) => {
    setEditTarget(content);
  }, []);

  const onEditClose = useCallback(() => {
    setEditTarget(null);
  }, []);

  const onEditSaveSuccess = useCallback(
    (newCaption: string, newMediaUrl?: string) => {
      const target = editTargetRef.current;
      if (target) {
        updateItem(target.bentoAIContentId, (item) => ({
          ...item,
          textContent: newCaption,
          ...(newMediaUrl !== undefined && { mediaUrl: newMediaUrl }),
        }));
      }
      setEditTarget(null);
    },
    [updateItem],
  );

  const onDelete = useCallback(
    async (id: number) => {
      await deleteMutation.mutateAsync(id);
      removeItem(id);
    },
    [deleteMutation, removeItem],
  );

  // Schedule modal state
  const [scheduleTarget, setScheduleTarget] = useState<AishaAIContent | null>(null);
  const [publishNowTarget, setPublishNowTarget] = useState<AishaAIContent | null>(null);

  const onSchedule = useCallback((content: AishaAIContent) => {
    setScheduleTarget(content);
  }, []);

  const onScheduleClose = useCallback(() => {
    setScheduleTarget(null);
  }, []);

  const onScheduleSuccess = useCallback(() => {
    if (scheduleTarget) removeItem(scheduleTarget.bentoAIContentId);
    setScheduleTarget(null);
  }, [scheduleTarget, removeItem]);

  const onPublishNow = useCallback((content: AishaAIContent) => {
    setPublishNowTarget(content);
  }, []);

  const onPublishNowClose = useCallback(() => {
    setPublishNowTarget(null);
  }, []);

  const onPublishNowSuccess = useCallback(() => {
    if (publishNowTarget) removeItem(publishNowTarget.bentoAIContentId);
    setPublishNowTarget(null);
  }, [publishNowTarget, removeItem]);

  return {
    content: filteredContent,
    isLoading: isInitialLoading,
    hasMore,
    isLoadingMore,
    onLoadMore: loadMore,

    editTarget,
    onEdit,
    onEditClose,
    onEditSaveSuccess,

    onDelete,

    scheduleTarget,
    onSchedule,
    onScheduleClose,
    onScheduleSuccess,

    publishNowTarget,
    onPublishNow,
    onPublishNowClose,
    onPublishNowSuccess,
  };
}
