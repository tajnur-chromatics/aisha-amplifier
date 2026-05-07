"use client";

import { MoreVertical, TriangleAlert } from "lucide-react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { SchedulerDetailSheet } from "@/features/aisha-scheduler/components/detail-sheet";
import { useDeleteAishaScheduler } from "@/features/aisha-scheduler/hooks";
import { AishaContentType, type AishaScheduler } from "@/features/aisha-scheduler/types";
import type { Brand } from "@/features/brand/types";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";
import { parseBackendTimestamp } from "@/utils/date";
import { getErrorMessage } from "@/utils/error";
import { getPlatformIcon } from "../utils";
import { VideoCardBody } from "./video-card-body";

interface ScheduledPostCardProps {
  post: AishaScheduler;
  brand: Brand | undefined;
}

export function ScheduledPostCard({ post, brand }: ScheduledPostCardProps) {
  const [selectedPost, setSelectedPost] = useState<AishaScheduler | null>(null);
  const [editPost, setEditPost] = useState<AishaScheduler | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const deleteScheduler = useDeleteAishaScheduler();

  const formattedDate = parseBackendTimestamp(post.whenToPublish).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <>
      <div
        className="rounded-xl overflow-hidden bg-[#EAE6E3] dark:bg-white/10 cursor-pointer"
        onClick={() => setSelectedPost(post)}
      >
        <div className="flex items-center justify-between px-3 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1 mr-2">
            <div className="relative shrink-0">
              <Avatar className="w-9 h-9">
                <AvatarImage
                  src={post.platformSpecificprofilePic ?? brand?.logoUrl ?? undefined}
                  alt={post.platformSpecificName}
                />
                <AvatarFallback className="bg-gray-300 dark:bg-gray-700 text-sm font-medium">
                  {(post.platformSpecificName || brand?.name || "?").charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-0.5 -right-0.5">{getPlatformIcon(post.platform)}</div>
            </div>
            <div className="min-w-0 flex-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>
                      <p className="text-sm font-medium truncate">{post?.platformSpecificName || brand?.name}</p>
                      <p className="text-xs text-black/50 dark:text-white/50 line-clamp-1">{formattedDate}</p>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-white">{post?.platformSpecificName || brand?.name}</p>
                    <p className="text-white/70 text-xs">{formattedDate}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant={"ghost"}
                className="p-2 rounded-full w-9 h-9 bg-white/40 dark:bg-white/10 hover:bg-white/60 hover:dark:bg-white/20 transition-colors"
              >
                <MoreVertical className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" collisionPadding={16}>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setEditPost(post);
                }}
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleteDialogOpen(true);
                }}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="relative">
          {post.content?.contentType === AishaContentType.Video ? (
            <VideoCardBody mediaUrl={post.content.mediaUrl} textContent={post.content.textContent} />
          ) : post.content?.mediaUrl ? (
            <>
              <div className="relative w-full h-63 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.content.mediaUrl}
                  alt=""
                  role="presentation"
                  className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.content.mediaUrl}
                  alt=""
                  className="relative w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
              <div className="px-4 py-6 absolute bottom-0 w-full bg-linear-to-t from-black/90 via-black/75 to-transparent backdrop-blur-sm">
                <p className="text-sm text-white/80 line-clamp-2">{post.content?.textContent}</p>
              </div>
            </>
          ) : (
            <div className="w-full h-63 p-4">
              <p className="text-sm text-black/80 dark:text-white/80 line-clamp-6 md:line-clamp-8 xl:line-clamp-10">
                {post.content?.textContent}
              </p>
            </div>
          )}
        </div>
      </div>
      {/* post details */}
      <SchedulerDetailSheet
        schedulerId={selectedPost?.bentoSchedulerId ?? null}
        open={!!selectedPost}
        onOpenChange={(open) => !open && setSelectedPost(null)}
        onPostEdit={(post) => setEditPost(post)}
        initialData={selectedPost ?? undefined}
      />
      {/* post caption edit modal */}
      <EditPostModal post={editPost} open={!!editPost} onOpenChange={(open) => !open && setEditPost(null)} />
      {/* delete confirmation */}
      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!open) deleteScheduler.reset();
          setDeleteDialogOpen(open);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the scheduled post.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteScheduler.isError && (
            <Alert variant="destructive" className="rounded-xl max-h-24 overflow-y-auto [overflow-wrap:anywhere]">
              <TriangleAlert className="h-4 w-4" />
              <AlertDescription>{getErrorMessage(deleteScheduler.error)}</AlertDescription>
            </Alert>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteScheduler.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                deleteScheduler.reset();
                deleteScheduler.mutate(post.bentoSchedulerId, {
                  onSuccess: () => setDeleteDialogOpen(false),
                });
              }}
              disabled={deleteScheduler.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteScheduler.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
