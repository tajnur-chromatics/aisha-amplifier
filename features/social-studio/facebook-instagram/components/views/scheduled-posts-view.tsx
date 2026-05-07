"use client";

import { useState } from "react";
import { toast } from "sonner";
import AiGeneratedPostsList from "@/features/ai-generated-posts/components/ai-generated-posts-list";
import {
  useUpdateAiGeneratedPost,
  useDeleteAiGeneratedPost,
} from "@/features/ai-generated-posts/hooks";
import {
  AiGeneratedPost,
  UpdateAiGeneratedPostRequest,
} from "@/features/ai-generated-posts/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  formatDateForBackend,
  parseBackendTimestamp,
  getLocalDatetimeMin,
} from "@/utils/date";

interface ScheduledPostsViewProps {
  platform: "facebook" | "instagram";
  userPageTokenId?: number;
}

export default function ScheduledPostsView({
  platform,
  userPageTokenId,
}: ScheduledPostsViewProps) {
  const [editingPost, setEditingPost] = useState<AiGeneratedPost | null>(null);
  const [deletingPostId, setDeletingPostId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editMediaUrl, setEditMediaUrl] = useState("");
  const [editPublishAt, setEditPublishAt] = useState("");

  const updateMutation = useUpdateAiGeneratedPost();
  const deleteMutation = useDeleteAiGeneratedPost();

  // Handle edit post
  const handleEditPost = (post: AiGeneratedPost) => {
    setEditingPost(post);
    setEditContent(post.content);
    setEditMediaUrl(post.mediaUrlsJson);
    // Convert UTC to local datetime-local format
    const localDate = parseBackendTimestamp(post.publishAtUtc);
    const year = localDate.getFullYear();
    const month = String(localDate.getMonth() + 1).padStart(2, "0");
    const day = String(localDate.getDate()).padStart(2, "0");
    const hours = String(localDate.getHours()).padStart(2, "0");
    const minutes = String(localDate.getMinutes()).padStart(2, "0");
    setEditPublishAt(`${year}-${month}-${day}T${hours}:${minutes}`);
  };

  // Handle save edit
  const handleSaveEdit = async () => {
    if (!editingPost) return;

    const updateRequest: UpdateAiGeneratedPostRequest = {
      aiGeneratedPostId: editingPost.aiGeneratedPostId,
      content: editContent,
      mediaUrlsJson: editMediaUrl,
      publishAtUtc: formatDateForBackend(new Date(editPublishAt)),
    };

    updateMutation.mutate(updateRequest, {
      onSuccess: () => {
        setEditingPost(null);
        toast.success("Post updated successfully");
      },
    });
  };

  // Handle delete post
  const handleDeletePost = (postId: number) => {
    setDeletingPostId(postId);
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!deletingPostId) return;

    deleteMutation.mutate(deletingPostId, {
      onSuccess: () => {
        setDeletingPostId(null);
        toast.success("Post deleted successfully");
      },
    });
  };

  // Get page/user name based on platform
  const getPageName = () => {
    // Return undefined when no real page data is available
    return undefined;
  };

  return (
    <div className="w-full">
      <AiGeneratedPostsList
        platform={platform}
        userPageTokenId={userPageTokenId}
        pageName={platform === "facebook" ? getPageName() : undefined}
        username={platform === "instagram" ? getPageName() : undefined}
        onEditPost={handleEditPost}
        onDeletePost={handleDeletePost}
      />

      {/* Edit Post Dialog */}
      <Dialog open={!!editingPost} onOpenChange={() => setEditingPost(null)}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Edit Scheduled Post</DialogTitle>
            <DialogDescription>
              Make changes to your scheduled post. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="What's on your mind?"
                className="min-h-[150px]"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="media">Media URL</Label>
              <Input
                id="media"
                value={editMediaUrl}
                onChange={(e) => setEditMediaUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="publishAt">Publish Date & Time</Label>
              <Input
                id="publishAt"
                type="datetime-local"
                value={editPublishAt}
                onChange={(e) => setEditPublishAt(e.target.value)}
                min={getLocalDatetimeMin()}
                className="bg-popover"
              />
              <p className="text-xs text-muted-foreground">
                Times are shown in your local timezone
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditingPost(null)}
              disabled={updateMutation.isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveEdit}
              disabled={updateMutation.isLoading}
            >
              {updateMutation.isLoading ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deletingPostId}
        onOpenChange={() => setDeletingPostId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              scheduled post.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isLoading}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleteMutation.isLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isLoading ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
