"use client";

import { VideoPlayer } from "@/components/common/video-player/video-player";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateAiGeneratedPost } from "@/features/ai-generated-posts/hooks";
import {
  useUpdateCustomImageCaption,
  useUpdateCustomPostCaption,
  useUpdateCustomReelCaption,
} from "@/features/scheduling/hooks/use-scheduling";
import type { ScheduleListItem } from "@/features/scheduling/types";
import { Pencil, Save, X } from "lucide-react";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";

interface SchedulePreviewContentProps {
  schedule: ScheduleListItem;
  onCaptionUpdated?: () => void;
}

export function SchedulePreviewContent({
  schedule,
  onCaptionUpdated,
}: SchedulePreviewContentProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editCaption, setEditCaption] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Local caption state - updated on save to show immediately
  const initialCaption = schedule.post.caption || schedule.post.content || "";
  const [localCaption, setLocalCaption] = useState(initialCaption);

  // Reset local caption when schedule changes (opening different post)
  useEffect(() => {
    setLocalCaption(schedule.post.caption || schedule.post.content || "");
  }, [schedule.customGeneratorPublishSchedulerId, schedule.post.caption, schedule.post.content]);

  // Mutation hooks
  const updateAiGenerated = useUpdateAiGeneratedPost();
  const updateImageCaption = useUpdateCustomImageCaption();
  const updatePostCaption = useUpdateCustomPostCaption();
  const updateReelCaption = useUpdateCustomReelCaption();

  const caption = localCaption;

  // Get media
  const getMedia = () => {
    if (schedule.post.videoUrl) {
      return {
        type: "video" as const,
        url: schedule.post.videoUrl,
        thumbnail: schedule.post.thumbnailUrl,
      };
    }
    if (schedule.post.imageUrls) {
      try {
        const urls = JSON.parse(schedule.post.imageUrls);

        return { type: "image" as const, url: urls[0] || null };
      } catch {
        return null;
      }
    }
    if (schedule.post.imageUrl) {
      return { type: "image" as const, url: schedule.post.imageUrl };
    }
    return null;
  };

  const media = getMedia();

  const handleEditClick = () => {
    setEditCaption(caption);
    setIsEditing(true);
    // Focus textarea after state update
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditCaption("");
  };

  const isSaving =
    updateAiGenerated.isLoading ||
    updateImageCaption.isPending ||
    updatePostCaption.isPending ||
    updateReelCaption.isPending;

  const handleSaveCaption = () => {
    const onSuccess = () => {
      setLocalCaption(editCaption); // Update local state immediately
      setIsEditing(false);
      setEditCaption("");
      onCaptionUpdated?.();
    };

    if (schedule.aiGeneratedPostId) {
      // AI Generated post - use useUpdateAiGeneratedPost
      updateAiGenerated.mutate(
        {
          aiGeneratedPostId: schedule.aiGeneratedPostId,
          content: editCaption,
          mediaUrlsJson: schedule.post.imageUrls || "[]",
          publishAtUtc: schedule.whenToPublish,
        },
        { onSuccess }
      );
    } else if (schedule.customImageGeneratorId) {
      // Custom Image - use useUpdateCustomImageCaption
      updateImageCaption.mutate(
        {
          customImageGeneratorId: schedule.customImageGeneratorId,
          caption: editCaption,
        },
        { onSuccess }
      );
    } else if (schedule.customPostGeneratorId) {
      // Custom Post - use useUpdateCustomPostCaption
      updatePostCaption.mutate(
        {
          customPostGeneratorId: schedule.customPostGeneratorId,
          generatedContent: editCaption,
        },
        { onSuccess }
      );
    } else if (schedule.customReelGeneratorId) {
      // Custom Reel - use useUpdateCustomReelCaption
      updateReelCaption.mutate(
        {
          customReelGeneratorId: schedule.customReelGeneratorId,
          caption: editCaption,
        },
        { onSuccess }
      );
    }
  };

  // Dynamic height based on whether media exists
  const captionHeight = media?.url ? "h-[150px]" : "h-[350px]";

  return (
    <div className="bg-muted/30 p-6 flex flex-col h-full">
      {/* Caption Section - expands when no media */}
      <div className={media ? "flex flex-col" : "flex flex-col flex-1"}>
        <Label className="text-sm font-medium mb-2 block">Caption</Label>

        {isEditing ? (
          // Edit Mode
          <>
            <Textarea
              ref={textareaRef}
              value={editCaption}
              onChange={(e) => setEditCaption(e.target.value)}
              placeholder="Enter caption..."
              className={`${captionHeight} resize-none bg-background border-input rounded-lg p-3 text-sm focus:ring-2 focus:ring-ring focus:border-input`}
            />
            <div className="flex gap-2 mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancelEdit}
                disabled={isSaving}
                className="flex-1"
              >
                <X className="w-4 h-4 mr-1" />
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSaveCaption}
                disabled={isSaving}
                className="flex-1"
              >
                <Save className="w-4 h-4 mr-1" />
                {isSaving ? "Saving..." : "Save Caption"}
              </Button>
            </div>
          </>
        ) : (
          // View Mode
          <>
            <ScrollArea
              className={`${captionHeight} rounded-lg border bg-background p-3`}
            >
              <p className="text-sm whitespace-pre-wrap">
                {caption || "No caption"}
              </p>
            </ScrollArea>
            <Button
              variant="outline"
              size="sm"
              onClick={handleEditClick}
              className="mt-3 w-fit"
            >
              <Pencil className="w-4 h-4 mr-1" />
              Edit Caption
            </Button>
          </>
        )}
      </div>

      {/* Media Preview - only show if media exists */}
      {media?.url && (
        <div className="mt-4 flex-1 flex flex-col min-h-0">
          <Label className="text-sm font-medium mb-2">Preview</Label>

          <div className="relative flex-1 min-h-[200px] rounded-xl overflow-hidden bg-muted">
            {media.type === "video" ? (
              <div className="w-full h-full flex items-center justify-center">
                <VideoPlayer
                  src={media.url}
                  poster={media.thumbnail}
                  aspectRatio="9:16"
                  autoPlay={false}
                  loop={false}
                  muted={true}
                  className="max-w-[200px] max-h-[320px]"
                />
              </div>
            ) : (
              <Image
                src={media.url}
                alt="Post preview"
                fill
                className="object-cover"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
