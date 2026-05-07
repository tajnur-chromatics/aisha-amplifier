"use client";

import { format } from "date-fns";
import { Archive, ChevronDown, Loader2, MoreVertical, Pencil, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import AishaLogoShort from "@/assets/logos/aisha-logo-short";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BRAND } from "@/constants/brand";
import { useConversationsContext } from "@/context/conversations-context";
import { parseBackendTimestamp } from "@/utils/date";
import { EditConversationDialog } from "./edit-conversation-dialog";

interface ConversationSidebarProps {
  currentConvId?: string;
  onClose?: () => void;
}

export default function ConversationSidebar({ currentConvId, onClose }: ConversationSidebarProps) {
  const router = useRouter();
  const params = useParams();
  const brandId = params.brandId as string;
  const basePath = `/brands/${brandId}/aisha-ai`;
  const {
    conversations,
    isLoading,
    isLoadingMore,
    hasMore,
    loadConversations,
    loadMoreConversations,
    updateConversation,
    deleteConversation,
    archiveConversation,
  } = useConversationsContext();

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [recentOpen, setRecentOpen] = useState(true);
  const [selectedConversation, setSelectedConversation] = useState<{
    id: number;
    title: string;
  } | null>(null);

  // Infinite scroll sentinel ref
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Infinite scroll: observe sentinel element
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isLoading) {
          loadMoreConversations();
        }
      },
      {
        // Observe within the nearest scrollable ancestor (Radix ScrollArea viewport)
        root: sentinel.closest("[data-radix-scroll-area-viewport]"),
        rootMargin: "0px 0px 100px 0px",
        threshold: 0,
      },
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [hasMore, isLoadingMore, isLoading, loadMoreConversations]);

  const handleEdit = (id: number, title: string) => {
    setSelectedConversation({ id, title });
    setEditDialogOpen(true);
  };

  const handleDelete = (id: number, title: string) => {
    setSelectedConversation({ id, title });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedConversation) return;

    try {
      await deleteConversation(selectedConversation.id);

      // If deleting current conversation, redirect to home
      if (currentConvId === selectedConversation.id.toString()) {
        router.push(basePath);
      }

      setDeleteDialogOpen(false);
      setSelectedConversation(null);
    } catch (error) {
      console.error("Error deleting conversation:", error);
      // Error already handled by hook
    }
  };

  const handleArchive = async (id: number) => {
    try {
      await archiveConversation(id);

      // If archiving current conversation, redirect to home
      if (currentConvId === id.toString()) {
        router.push(basePath);
      }
    } catch (error) {
      console.error("Error archiving conversation:", error);
      // Error already handled by hook
    }
  };

  const handleSaveEdit = async (id: number, newTitle: string) => {
    await updateConversation(id, newTitle, brandId);
  };

  return (
    <>
      <div className="flex flex-col h-full">
        {/* Header */}
        {onClose && (
          <div className="p-4 flex items-center justify-end">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden shrink-0"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
        {/* new logo */}
        <div className="flex items-center gap-3 p-5 pb-3 border-b">
          <AishaLogoShort className="w-7 h-7" />
          <h1 className="font-urbanist text-xl font-semibold leading-[115%] text-destructive">{BRAND.aiName}</h1>
        </div>

        {/* New Conversation Button */}
        <div className="px-5 pt-4 pb-2">
          <Link href={basePath} className="block">
            <Button
              variant="ghost"
              className="w-full justify-center gap-2 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive font-medium"
              aria-label="Start new conversation"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Conversation</span>
            </Button>
          </Link>
        </div>

        {/* Generated Content */}
        <div className="px-5 pt-4 pb-1">
          <Link
            href={`${basePath}/generated-content`}
            className="text-sm  rounded-lg flex items-center justify-center gap-2 border border-primary p-2 font-medium text-foreground hover:text-primary transition-colors"
          >
            Generated Content
          </Link>
        </div>

        {/* Recent conversation - Collapsible */}
        <div className="px-5 pt-3 pb-1">
          <button
            className="flex items-center justify-between w-full text-sm font-medium text-foreground cursor-pointer"
            onClick={() => setRecentOpen((prev) => !prev)}
            aria-expanded={recentOpen}
          >
            <span>Recent conversation</span>
            <ChevronDown
              className={`h-4 w-4 text-muted-foreground transition-transform ${recentOpen ? "" : "-rotate-90"}`}
            />
          </button>
        </div>

        {/* Conversation History */}
        {recentOpen && (
          <div className="flex-1 overflow-hidden px-4 pt-1">
            <ScrollArea className="h-full">
              <div className="space-y-0.5 pb-4">
                {isLoading ? (
                  <div className="px-3 py-2 text-sm text-muted-foreground">Loading conversations...</div>
                ) : conversations.length === 0 ? (
                  <p className="px-3 py-2 text-sm text-muted-foreground">No conversations yet</p>
                ) : (
                  <nav className="space-y-0.5" aria-label="Conversation history">
                    {conversations.map((conv) => {
                      const lastActivity = parseBackendTimestamp(conv.lastActivityAt || conv.createdAt || "");
                      const formattedDate = format(lastActivity, "MMM d, yyyy 'at' h:mm a");
                      return (
                        <div
                          key={conv.mustardConversationId}
                          className={`group flex items-center gap-2 rounded-lg transition-colors ${
                            currentConvId === conv.mustardConversationId.toString()
                              ? "bg-muted/60 text-foreground font-medium px-3 py-2"
                              : "text-muted-foreground hover:bg-muted/40 px-3 py-2"
                          }`}
                        >
                          <Link
                            href={`${basePath}/${conv.mustardConversationId}`}
                            className="flex-1 min-w-0"
                            onClick={onClose}
                          >
                            <div className="text-sm line-clamp-1">{conv.conversationTitle}</div>
                            <div className="text-xs text-muted-foreground">{formattedDate}</div>
                          </Link>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <MoreVertical className="h-3.5 w-3.5" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => handleEdit(conv.mustardConversationId, conv.conversationTitle)}
                              >
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleArchive(conv.mustardConversationId)}>
                                <Archive className="h-4 w-4 mr-2" />
                                Archive
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(conv.mustardConversationId, conv.conversationTitle)}
                                className="text-destructive focus:text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      );
                    })}
                  </nav>
                )}

                {/* Infinite scroll sentinel + loading indicator */}
                {hasMore && !isLoading && (
                  <div ref={sentinelRef} className="flex items-center justify-center py-3">
                    {isLoadingMore && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      {selectedConversation && (
        <EditConversationDialog
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          conversationId={selectedConversation.id}
          currentTitle={selectedConversation.title}
          onSave={handleSaveEdit}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Conversation?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &ldquo;
              {selectedConversation?.title}&rdquo;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
