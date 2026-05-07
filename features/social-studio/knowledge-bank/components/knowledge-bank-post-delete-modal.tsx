"use client";

import { AlertCircle } from "lucide-react";
import React, { useEffect, useState } from "react";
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
import { useDeleteCollectedPost } from "@/features/social/collected-posts/hooks/use-delete-collected-post";
import { SocialPlatform } from "@/services/social-content-deletion.service";
import { getErrorMessage } from "@/utils/error";

type PostType = "FacebookPost" | "InstagramPost" | "TikTokPost";

interface PropsType {
  post: {
    id: number | undefined;
    postType: PostType;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const postTypeToPlatform: Record<PostType, SocialPlatform> = {
  FacebookPost: "Facebook",
  InstagramPost: "Instagram",
  TikTokPost: "TikTok",
};

const postTypeDisplayNames: Record<PostType, string> = {
  FacebookPost: "Facebook",
  InstagramPost: "Instagram",
  TikTokPost: "TikTok",
};

export default function KnowledgeBankPostDeleteModal({ post, open, onOpenChange }: PropsType) {
  const deletePostMutation = useDeleteCollectedPost();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setErrorMessage(null);
    }
  }, [open]);

  const getPlatform = (): SocialPlatform => {
    return postTypeToPlatform[post.postType];
  };

  const confirmDelete = async () => {
    if (!post.id) return;

    setErrorMessage(null);

    try {
      await deletePostMutation.mutateAsync({
        postId: post.id,
        platform: getPlatform(),
      });
      onOpenChange(false);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error) || `Failed to delete ${getPlatform()} post`);
    }
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) setErrorMessage(null);
        onOpenChange(isOpen);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the {postTypeDisplayNames[post.postType]} post.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {errorMessage && (
          <Alert variant="destructive" className="rounded-xl max-h-24 overflow-y-auto [overflow-wrap:anywhere]">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel
            onClick={() => {
              onOpenChange(false);
              setErrorMessage(null);
            }}
            disabled={deletePostMutation.isPending}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={confirmDelete}
            disabled={deletePostMutation.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {deletePostMutation.isPending ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
