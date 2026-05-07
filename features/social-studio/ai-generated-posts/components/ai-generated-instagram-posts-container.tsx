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
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import AiGeneratedPostsList from "@/features/ai-generated-posts/components/ai-generated-posts-list";
import {
  useDeleteAiGeneratedPost,
  usePublishNowAiGeneratedPost,
  useUpdateAiGeneratedPost,
} from "@/features/ai-generated-posts/hooks";
import { AiGeneratedPost, UpdateAiGeneratedPostRequest } from "@/features/ai-generated-posts/types";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { useConnectionStatus } from "@/features/social-connections/facebook/hooks/use-connection-status";
import { findActivePage, findInstagramPage } from "@/features/social-connections/facebook/types";
import { formatDateForBackend, getLocalDatetimeMin, parseBackendTimestamp } from "@/utils/date";

type ViewTab = "published" | "scheduled";

export default function AiGeneratedInstagramPostsContainer() {
  const [activeTab, setActiveTab] = useState<ViewTab>("published");
  const [editingPost, setEditingPost] = useState<AiGeneratedPost | null>(null);
  const [deletingPostId, setDeletingPostId] = useState<number | null>(null);
  const [publishingPostId, setPublishingPostId] = useState<number | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editMediaUrl, setEditMediaUrl] = useState("");
  const [editPublishAt, setEditPublishAt] = useState("");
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
  const instagramUsername = activePage?.instagramUsername || "";
  const instagramUserId = activePage?.instagramUserId;

  const handleEditPost = (post: AiGeneratedPost) => {
    setEditingPost(post);
    setEditContent(post.content);
    setEditMediaUrl(post.mediaUrlsJson);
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
    };

    updateMutation.mutate(updateRequest, {
      onSuccess: () => {
        setEditingPost(null);
        toast.success("Post updated successfully");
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
      onError: (_error: Error) => {
        // Keep dialog open and show error
        setPublishError("We couldn't publish the post! Please try again...");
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

  const instaPage = findInstagramPage(connectedPages?.data);
  const instaPageLink = instaPage?.instagramUsername ? `https://www.instagram.com/${instaPage.instagramUsername}/` : "";

  return (
    <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          AI Generated Instagram Posts
        </h1>

        <Link
          href={instaPageLink}
          target="_blank"
          rel="noopener noreferrer"
          className="text-center
            px-4 py-2 sm:px-5 sm:py-2.5
            rounded-full
            text-white font-medium
            bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 
            transition-all duration-200
          "
        >
          View Instagram Page
        </Link>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="mb-6 w-full sm:w-fit bg-white/80 dark:bg-black/40 backdrop-blur-md border border-gray-200 dark:border-gray-700 shadow-sm">
          <TabsTrigger value="published">Published Posts</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled Posts</TabsTrigger>
        </TabsList>

        <TabsContent value="published" className="mt-0">
          <AiGeneratedPostsList
            platform="instagram"
            userPageTokenId={userPageTokenId}
            username={instagramUsername}
            instagramUserId={instagramUserId}
            status="published"
            onEditPost={handleEditPost}
            onDeletePost={handleDeletePost}
            onPublishNow={handlePublishNow}
          />
        </TabsContent>

        <TabsContent value="scheduled" className="mt-0">
          <AiGeneratedPostsList
            platform="instagram"
            userPageTokenId={userPageTokenId}
            username={instagramUsername}
            instagramUserId={instagramUserId}
            status="scheduled"
            onEditPost={handleEditPost}
            onDeletePost={handleDeletePost}
            onPublishNow={handlePublishNow}
          />
        </TabsContent>
      </Tabs>

      {/* Edit Post Dialog */}
      <Dialog open={!!editingPost} onOpenChange={() => setEditingPost(null)}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Edit Instagram Post</DialogTitle>
            <DialogDescription>Make changes to your Instagram post. Click save when you're done.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="content">Caption</Label>
              <Textarea
                id="content"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="Write your caption..."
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
              This action cannot be undone. This will permanently delete the Instagram post.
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
              This will immediately publish your scheduled Instagram post. The post will be published to your Instagram
              account right away.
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
              className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white"
            >
              {publishNowMutation.isLoading ? "Publishing..." : "Publish Now"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
