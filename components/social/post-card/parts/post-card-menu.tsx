"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical, Edit, Trash2, SendHorizonal, CalendarCheck } from "lucide-react";
import { PostCardMenuProps } from "../types";
import { usePostCard } from "../post-card-context";
import { cn } from "@/lib/utils";

export function PostCardMenu({ className }: PostCardMenuProps) {
  const { post, onEdit, onDelete, onPublishNow, onSchedule } = usePostCard();

  // Only show edit/delete for scheduled/draft posts
  const isEditable = post.status === "scheduled" || post.status === "draft";
  const canPublishNow = isEditable && onPublishNow;
  const canSchedule = post.status === "draft" && onSchedule;

  // Don't render menu if no actions available
  if (!isEditable && !canPublishNow && !canSchedule) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn("h-8 w-8", className)}
        >
          <MoreVertical className="h-4 w-4" />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {canSchedule && (
          <>
            <DropdownMenuItem
              onClick={() => onSchedule(post)}
              className="gap-2"
            >
              <CalendarCheck className="h-4 w-4" />
              Schedule Post
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        {canPublishNow && (
          <>
            <DropdownMenuItem
              onClick={() => onPublishNow(post)}
              className="gap-2"
            >
              <SendHorizonal className="h-4 w-4" />
              Publish Now
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        {isEditable && onEdit && (
          <DropdownMenuItem onClick={() => onEdit(post)} className="gap-2">
            <Edit className="h-4 w-4" />
            Edit Post
          </DropdownMenuItem>
        )}

        {isEditable && onDelete && (
          <DropdownMenuItem
            onClick={() => onDelete(post.id)}
            variant="destructive"
            className="gap-2"
          >
            <Trash2 className="h-4 w-4" />
            Delete Post
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
