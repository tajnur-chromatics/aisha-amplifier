"use client";

import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import AiGeneratedPostsList from "@/features/ai-generated-posts/components/ai-generated-posts-list";
import {
  useDeleteAiGeneratedPost,
  usePublishNowAiGeneratedPost,
  useUpdateAiGeneratedPost,
} from "@/features/ai-generated-posts/hooks";
import {
  AiGeneratedPost,
  ModerationStatus,
  PostStatus,
  UpdateAiGeneratedPostRequest,
} from "@/features/ai-generated-posts/types";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { useConnectionStatus } from "@/features/social-connections/facebook/hooks/use-connection-status";
import { findActivePage, findFacebookPage } from "@/features/social-connections/facebook/types";
import { formatDateForBackend, getLocalDatetimeMin, parseBackendTimestamp } from "@/utils/date";

type ViewTab = "published" | "scheduled";

export default function AiGeneratedFacebookPostsContainer() {
  const [activeTab, setActiveTab] = useState<ViewTab>("published");
  const [editingPost, setEditingPost] = useState<AiGeneratedPost | null>(null);
  const [deletingPostId, setDeletingPostId] = useState<number | null>(null);
  const [publishingPostId, setPublishingPostId] = useState<number | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editMediaUrl, setEditMediaUrl] = useState("");
  const [editPublishAt, setEditPublishAt] = useState("");
  const [editModerationStatus, setEditModerationStatus] = useState<ModerationStatus>(ModerationStatus.Pending);
  const [schedulingPost, setSchedulingPost] = useState<AiGeneratedPost | null>(null);
  const router = useRouter();

  const updateMutation = useUpdateAiGeneratedPost();
  const deleteMutation = useDeleteAiGeneratedPost();
  const publishNowMutation = usePublishNowAiGeneratedPost();
  const connectionStatus = useConnectionStatus();
  const connectedPages = useConnectedPages();

  // Redirect to onboarding if not connected
  useEffect(() => {
    if (!connectionStatus.isLoading && !connectionStatus.data?.platformUserId) {
      router.push("/social-studio/facebook-instagram/onboarding");
    }
  }, [connectionStatus.isLoading, connectionStatus.data, router]);

  const activePage = findActivePage(connectedPages.data);
  const userPageTokenId = activePage?.userPageTokenId;
  const pageName = activePage?.pageName || "";
  const pageId = activePage?.pageId;

  const handleEditPost = (post: AiGeneratedPost) => {
    setEditingPost(post);
    setEditContent(post.content);
    setEditMediaUrl(post.mediaUrlsJson);
    setEditModerationStatus(post.moderationStatus ?? ModerationStatus.Pending);
    const localDate = parseBackendTimestamp(post.publishAtUtc);
    const year = localDate.getFullYear();
    const month = String(localDate.getMonth() + 1).padStart(2, "0");
    const day = String(localDate.getDate()).padStart(2, "0");
    const hours = String(localDate.getHours()).padStart(2, "0");
    const minutes = String(localDate.getMinutes()).padStart(2, "0");
    setEditPublishAt(`${year}-${month}-${day}T${hours}:${minutes}`);
  };

  const handleSaveEdit = async () => {
    if (!editingPost) return;

    const updateRequest: UpdateAiGeneratedPostRequest = {
      aiGeneratedPostId: editingPost.aiGeneratedPostId,
      content: editContent,
      mediaUrlsJson: editMediaUrl,
      publishAtUtc: formatDateForBackend(new Date(editPublishAt)),
      moderationStatus: editModerationStatus,
    };

    updateMutation.mutate(updateRequest, {
      onSuccess: () => {
        setEditingPost(null);
      },
    });
  };

  const handleDeletePost = (postId: number) => {
    setDeletingPostId(postId);
  };

  const confirmDelete = async () => {
    if (!deletingPostId) return;

    deleteMutation.mutate(deletingPostId, {
      onSuccess: () => {
        setDeletingPostId(null);
        toast.success("Post deleted successfully");
      },
    });
  };

  const handlePublishNow = (postId: number) => {
    setPublishingPostId(postId);
    setPublishError(null); // Clear any previous errors
  };

  const confirmPublishNow = async () => {
    if (!publishingPostId) return;

    setPublishError(null); // Clear error before attempting

    publishNowMutation.mutate(publishingPostId, {
      onSuccess: () => {
        setPublishingPostId(null);
        setPublishError(null);
      },
      onError: () => {
        // Keep dialog open and show error
        setPublishError("We couldn't publish the post! Please try again...");
      },
    });
  };

  const handleSchedulePost = (post: AiGeneratedPost) => {
    setSchedulingPost(post);
  };

  const confirmSchedulePost = () => {
    if (!schedulingPost) return;

    const updateRequest: UpdateAiGeneratedPostRequest = {
      aiGeneratedPostId: schedulingPost.aiGeneratedPostId,
      content: schedulingPost.content,
      mediaUrlsJson: schedulingPost.mediaUrlsJson,
      publishAtUtc: schedulingPost.publishAtUtc,
      status: PostStatus.Scheduled,
    };

    updateMutation.mutate(updateRequest, {
      onSuccess: () => {
        setSchedulingPost(null);
        toast.success("Post scheduled successfully");
      },
    });
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value as ViewTab);
  };

  if (connectionStatus.isLoading || connectedPages.isLoading) {
    return (
      <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-6">
          <Skeleton className="h-10 w-80 mb-6" />
          <Skeleton className="h-12 w-55 mb-6 rounded-full" />
        </div>
        <Skeleton className="h-10 w-64 mb-6" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[400px] w-full max-w-[680px] mx-auto" />
          ))}
        </div>
      </div>
    );
  }

  // Connection check is handled by useEffect redirect
  if (connectedPages.data && connectedPages.data.length === 0) {
    return null; // Will redirect to onboarding
  }

  const fbPage = findFacebookPage(connectedPages?.data);
  const fbPageLink = fbPage?.pageId ? `https://www.facebook.com/${fbPage.pageId}` : "";

  return (
    <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          AI Generated Facebook Posts
        </h1>

        <Link
          href={fbPageLink}
          target="_blank"
          rel="noopener noreferrer"
          className="text-center
              px-4 py-2 sm:px-5 sm:py-2.5
              rounded-full
              bg-blue-500 text-white font-medium
              hover:bg-blue-600 active:bg-blue-700
              transition-colors duration-200
            "
        >
          View Facebook Page
        </Link>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="w-full sm:w-fit mb-4 sm:mb-6 bg-white/80 dark:bg-black/40 backdrop-blur-md border border-gray-200 dark:border-gray-700 shadow-sm">
          <TabsTrigger value="published" className="text-xs sm:text-sm">
            Published Posts
          </TabsTrigger>
          <TabsTrigger value="scheduled" className="text-xs sm:text-sm">
            Scheduled Posts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="published" className="mt-0">
          <AiGeneratedPostsList
            platform="facebook"
            userPageTokenId={userPageTokenId}
            pageName={pageName}
            pageId={pageId}
            status="published"
            onEditPost={handleEditPost}
            onDeletePost={handleDeletePost}
            onPublishNow={handlePublishNow}
            onSchedulePost={handleSchedulePost}
          />
        </TabsContent>

        <TabsContent value="scheduled" className="mt-0">
          <AiGeneratedPostsList
            platform="facebook"
            userPageTokenId={userPageTokenId}
            pageName={pageName}
            pageId={pageId}
            status="scheduled"
            onEditPost={handleEditPost}
            onDeletePost={handleDeletePost}
            onPublishNow={handlePublishNow}
            onSchedulePost={handleSchedulePost}
          />
        </TabsContent>
      </Tabs>

      {/* Edit Post Dialog */}
      <Dialog open={!!editingPost} onOpenChange={() => setEditingPost(null)}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Edit Facebook Post</DialogTitle>
            <DialogDescription>Make changes to your Facebook post. Click save when you're done.</DialogDescription>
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
              <Label htmlFor="publishAt">Publish Date & Time</Label>
              <Input
                id="publishAt"
                type="datetime-local"
                value={editPublishAt}
                onChange={(e) => setEditPublishAt(e.target.value)}
                min={getLocalDatetimeMin()}
                className="bg-popover"
              />
              <p className="text-xs text-muted-foreground">Times are shown in your local timezone</p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="moderationStatus">Moderation Status</Label>
              <Select
                value={String(editModerationStatus)}
                onValueChange={(value) => setEditModerationStatus(Number(value) as ModerationStatus)}
              >
                <SelectTrigger className="w-full bg-popover">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={String(ModerationStatus.Pending)}>Draft</SelectItem>
                  <SelectItem value={String(ModerationStatus.Approved)}>Approved</SelectItem>
                  <SelectItem value={String(ModerationStatus.Flagged)}>Review Required</SelectItem>
                  <SelectItem value={String(ModerationStatus.Rejected)}>Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingPost(null)} disabled={updateMutation.isLoading}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={updateMutation.isLoading}>
              {updateMutation.isLoading ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingPostId} onOpenChange={() => setDeletingPostId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the Facebook post.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isLoading}>Cancel</AlertDialogCancel>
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

      {/* Publish Now Confirmation Dialog */}
      <AlertDialog
        open={!!publishingPostId}
        onOpenChange={(open) => {
          // Only allow closing if not loading and user wants to close
          if (!open && !publishNowMutation.isLoading) {
            setPublishingPostId(null);
            setPublishError(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Publish Post Now?</AlertDialogTitle>
            <AlertDialogDescription>
              This will immediately publish your scheduled Facebook post. The post will be published to your Facebook
              page right away.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {publishError && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{publishError}</AlertDescription>
            </Alert>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={publishNowMutation.isLoading}>Cancel</AlertDialogCancel>
            <Button
              onClick={confirmPublishNow}
              disabled={publishNowMutation.isLoading}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              {publishNowMutation.isLoading ? "Publishing..." : "Publish Now"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Schedule Post Confirmation Dialog */}
      <AlertDialog open={!!schedulingPost} onOpenChange={() => setSchedulingPost(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Schedule this post?</AlertDialogTitle>
            <AlertDialogDescription>
              This will schedule your Facebook post to be published at the scheduled time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={updateMutation.isLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmSchedulePost}
              disabled={updateMutation.isLoading}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {updateMutation.isLoading ? "Scheduling..." : "Schedule"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
