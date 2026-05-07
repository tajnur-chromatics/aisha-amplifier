"use client";

import { format } from "date-fns";
import { Check, CheckCheck, CheckSquare, Loader2, MinusSquare, Square, Trash2, X } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  useClearAllNotifications,
  useClearNotification,
  useDeleteNotification,
} from "@/features/notifications/hooks/use-clear-notification";
import { useInfiniteNotifications } from "@/features/notifications/hooks/use-notifications";
import { Notification, PaginationMetadata } from "@/features/notifications/types/notification-types";
import { cn } from "@/lib/utils";
import { ensureUtcTimestamp } from "@/utils/date";

interface NotificationSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNotificationClick: (notification: Notification) => void;
  allNotifications: Notification[];
  allPagination?: PaginationMetadata;
  unreadNotifications: Notification[];
  unreadPagination?: PaginationMetadata;
  isLoadingAll: boolean;
  isLoadingUnread: boolean;
  totalUnreadCount: number;
}

const getNotificationStyles = (type: string) => {
  const styles: Record<string, { border: string; bg: string; hoverBg: string; selectedBg: string }> = {
    success: {
      border: "border-green-500/50",
      bg: "bg-green-50 dark:bg-green-950/20",
      hoverBg: "hover:bg-green-100 dark:hover:bg-green-950/30",
      selectedBg: "bg-green-100 dark:bg-green-950/40",
    },
    error: {
      border: "border-destructive/50",
      bg: "bg-destructive/10",
      hoverBg: "hover:bg-destructive/15",
      selectedBg: "bg-destructive/20",
    },
    critical: {
      border: "border-destructive/50",
      bg: "bg-destructive/10",
      hoverBg: "hover:bg-destructive/15",
      selectedBg: "bg-destructive/20",
    },
    warning: {
      border: "border-amber-500/50",
      bg: "bg-amber-50 dark:bg-amber-950/20",
      hoverBg: "hover:bg-amber-100 dark:hover:bg-amber-950/30",
      selectedBg: "bg-amber-100 dark:bg-amber-950/40",
    },
    info: {
      border: "border-blue-500/50",
      bg: "bg-blue-50 dark:bg-blue-950/20",
      hoverBg: "hover:bg-blue-100 dark:hover:bg-blue-950/30",
      selectedBg: "bg-blue-100 dark:bg-blue-950/40",
    },
  };

  return (
    styles[type.toLowerCase()] ?? {
      border: "border-border",
      bg: "bg-muted/30",
      hoverBg: "hover:bg-muted/50",
      selectedBg: "bg-muted/60",
    }
  );
};

export function NotificationSheet({
  open,
  onOpenChange,
  onNotificationClick,
  totalUnreadCount,
}: NotificationSheetProps) {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Fetch notifications with infinite scrolling
  const {
    notifications: allNotifications,
    pagination: allPagination,
    isLoading: isLoadingAll,
    hasNextPage: hasNextPageAll,
    isFetchingNextPage: isFetchingNextPageAll,
    fetchNextPage: fetchNextPageAll,
  } = useInfiniteNotifications({ pageSize: 15 });

  const {
    notifications: unreadNotifications,
    isLoading: isLoadingUnread,
    hasNextPage: hasNextPageUnread,
    isFetchingNextPage: isFetchingNextPageUnread,
    fetchNextPage: fetchNextPageUnread,
  } = useInfiniteNotifications({ pageSize: 15, isRead: false });

  const totalCount = allPagination?.totalItems || 0;

  // Use the appropriate data based on filter
  const notifications = filter === "unread" ? unreadNotifications : allNotifications;
  const isLoading = filter === "unread" ? isLoadingUnread : isLoadingAll;
  const hasNextPage = filter === "unread" ? hasNextPageUnread : hasNextPageAll;
  const isFetchingNextPage = filter === "unread" ? isFetchingNextPageUnread : isFetchingNextPageAll;
  const fetchNextPage = filter === "unread" ? fetchNextPageUnread : fetchNextPageAll;

  const { clearNotification } = useClearNotification();
  const { clearAllNotifications, isClearing } = useClearAllNotifications();
  const { deleteNotification } = useDeleteNotification();

  // Selection helpers
  const currentPageIds = useMemo(() => notifications?.map((n) => n.notificationId) || [], [notifications]);

  const selectedOnCurrentPage = useMemo(
    () => currentPageIds.filter((id) => selectedIds.has(id)),
    [currentPageIds, selectedIds],
  );

  const allCurrentPageSelected = currentPageIds.length > 0 && selectedOnCurrentPage.length === currentPageIds.length;

  const someCurrentPageSelected = selectedOnCurrentPage.length > 0 && !allCurrentPageSelected;

  const selectedUnreadIds = useMemo(() => {
    if (!notifications) return [];
    return notifications.filter((n) => selectedIds.has(n.notificationId) && !n.isRead).map((n) => n.notificationId);
  }, [notifications, selectedIds]);

  // Handlers
  const toggleSelection = useCallback((id: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    if (allCurrentPageSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        currentPageIds.forEach((id) => next.delete(id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        currentPageIds.forEach((id) => next.add(id));
        return next;
      });
    }
  }, [allCurrentPageSelected, currentPageIds]);

  const handleMarkAsRead = (e: React.MouseEvent, notificationId: number, isRead: boolean) => {
    e.stopPropagation();
    if (!isRead) {
      clearNotification(notificationId);
    }
  };

  const handleBulkMarkAsRead = useCallback(() => {
    selectedUnreadIds.forEach((id) => {
      clearNotification(id);
    });
  }, [selectedUnreadIds, clearNotification]);

  const handleBulkDelete = useCallback(async () => {
    setIsBulkDeleting(true);
    const idsToDelete = Array.from(selectedIds);

    try {
      await Promise.all(idsToDelete.map((id) => deleteNotification(id)));
      toast.success(`${idsToDelete.length} notification${idsToDelete.length !== 1 ? "s" : ""} deleted`);
      setSelectedIds(new Set());
      setIsSelectionMode(false);
    } catch (error) {
      toast.error("Failed to delete some notifications");
      console.error(error);
    } finally {
      setIsBulkDeleting(false);
      setShowDeleteDialog(false);
    }
  }, [selectedIds, deleteNotification]);

  const exitSelectionMode = useCallback(() => {
    setIsSelectionMode(false);
    setSelectedIds(new Set());
  }, []);

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setFilter("all");
      setSelectedIds(new Set());
      setIsSelectionMode(false);
    }
    onOpenChange(open);
  };

  const handleFilterChange = (value: string) => {
    setFilter(value as "all" | "unread");
  };

  const handleNotificationClick = (notification: Notification) => {
    if (isSelectionMode) {
      toggleSelection(notification.notificationId);
    } else {
      onNotificationClick(notification);
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent className="w-full sm:max-w-lg [&>button]:hidden flex flex-col px-5 min-w-0">
          <SheetHeader className="flex-shrink-0">
            <div className="flex items-center justify-between">
              <SheetClose asChild>
                <Button variant="ghost" size="icon">
                  <X width={16} height={16} />
                </Button>
              </SheetClose>
              <SheetTitle>All Notifications</SheetTitle>
              {!isSelectionMode ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsSelectionMode(true)}
                  disabled={totalCount === 0}
                  className="h-8"
                >
                  Select
                </Button>
              ) : (
                <Button variant="ghost" size="sm" onClick={exitSelectionMode} className="h-8">
                  Cancel
                </Button>
              )}
            </div>
          </SheetHeader>

          {/* Selection Mode Action Bar */}
          {isSelectionMode && (
            <div className="flex items-center justify-between gap-2 py-3 px-1 border-b bg-muted/30 rounded-lg mt-2">
              <div className="flex items-center gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="sm" onClick={toggleSelectAll} className="h-8 px-2">
                      {allCurrentPageSelected ? (
                        <CheckSquare className="h-4 w-4" />
                      ) : someCurrentPageSelected ? (
                        <MinusSquare className="h-4 w-4" />
                      ) : (
                        <Square className="h-4 w-4" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{allCurrentPageSelected ? "Deselect all" : "Select all on page"}</TooltipContent>
                </Tooltip>
                <span className="text-sm text-muted-foreground">{selectedIds.size} selected</span>
              </div>
              <div className="flex items-center gap-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleBulkMarkAsRead}
                      disabled={selectedUnreadIds.length === 0}
                      className="h-8"
                    >
                      <CheckCheck className="h-4 w-4 mr-1" />
                      <span className="hidden sm:inline">Mark Read</span>
                      {selectedUnreadIds.length > 0 && (
                        <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                          {selectedUnreadIds.length}
                        </Badge>
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Mark selected as read</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setShowDeleteDialog(true)}
                      disabled={selectedIds.size === 0}
                      className="h-8"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      <span className="hidden sm:inline">Delete</span>
                      {selectedIds.size > 0 && (
                        <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs bg-destructive-foreground/20">
                          {selectedIds.size}
                        </Badge>
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Delete selected</TooltipContent>
                </Tooltip>
              </div>
            </div>
          )}

          {/* Quick Mark All Read (when not in selection mode) */}
          {!isSelectionMode && totalUnreadCount > 0 && (
            <div className="flex justify-end pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => clearAllNotifications()}
                disabled={isClearing}
                className="h-7 text-xs text-muted-foreground hover:text-foreground"
              >
                <CheckCheck className="h-3 w-3 mr-1" />
                Mark all as read
              </Button>
            </div>
          )}

          <Tabs value={filter} onValueChange={handleFilterChange} className="w-full pt-2 flex-shrink-0">
            <TabsList className="grid w-full grid-cols-2 bg-[#B1BFDA]/10 dark:bg-white/10 rounded-full backdrop-blur-md border border-gray-200 dark:border-gray-700 shadow-sm">
              <TabsTrigger
                value="all"
                className="text-xs sm:text-sm text-primary data-[state=active]:rounded-full data-[state=active]:bg-white/70 data-[state=active]:shadow-sm data-[state=active]:dark:bg-white/20"
              >
                All
              </TabsTrigger>
              <TabsTrigger
                value="unread"
                className="text-xs sm:text-sm text-primary data-[state=active]:rounded-full data-[state=active]:bg-white/70 data-[state=active]:shadow-sm data-[state=active]:dark:bg-white/20"
              >
                Unread
                {totalUnreadCount > 0 && (
                  <Badge variant="default" className="ml-2 h-5 px-1.5 text-xs text-white">
                    {totalUnreadCount > 99 ? "99+" : totalUnreadCount}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <ScrollArea ref={scrollAreaRef} className="flex-1 overflow-hidden">
            <div className="space-y-2 py-2">
              <div className="text-center py-1">
                {isLoading ? (
                  <p className="text-sm text-muted-foreground animate-pulse">Loading...</p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{totalCount}</span> notification
                    {totalCount !== 1 ? "s" : ""}
                    {totalUnreadCount > 0 && (
                      <span className="text-sky-600"> • {totalUnreadCount > 99 ? "99+" : totalUnreadCount} unread</span>
                    )}
                  </p>
                )}
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-pulse text-sm text-muted-foreground">Loading notifications...</div>
                </div>
              ) : notifications && notifications.length > 0 ? (
                notifications.map((notification: Notification) => {
                  const typeStyles = getNotificationStyles(notification.notificationType);
                  const isSelected = selectedIds.has(notification.notificationId);

                  return (
                    <div
                      key={notification.notificationId}
                      onClick={() => handleNotificationClick(notification)}
                      className={cn(
                        "flex items-start gap-3 p-3 m-2 rounded-lg border cursor-pointer transition-all overflow-hidden",
                        typeStyles.border,
                        isSelected ? typeStyles.selectedBg : typeStyles.bg,
                        !isSelected && typeStyles.hoverBg,
                        isSelected && "ring-1 ring-primary/50",
                      )}
                    >
                      {isSelectionMode ? (
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleSelection(notification.notificationId)}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1 shrink-0"
                        />
                      ) : (
                        <span
                          className={cn(
                            "flex h-2 w-2 translate-y-2 rounded-full shrink-0",
                            !notification.isRead ? "bg-sky-500" : "bg-muted",
                          )}
                        />
                      )}

                      <div className="flex-1 space-y-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={cn(
                              "text-sm leading-snug",
                              !notification.isRead ? "font-semibold" : "font-normal text-muted-foreground",
                            )}
                          >
                            {notification.title}
                          </p>
                          {!isSelectionMode && !notification.isRead && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-2 shrink-0"
                                  onClick={(e) => handleMarkAsRead(e, notification.notificationId, notification.isRead)}
                                >
                                  <Check className="h-3 w-3" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Mark as Read</TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 break-all">
                          {notification.description}
                        </p>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(ensureUtcTimestamp(notification.createdAt)), "MMM d, h:mm a")}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <p className="text-sm">No notifications yet.</p>
                </div>
              )}

              {hasNextPage && (
                <div className="flex justify-center py-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="h-8 text-xs"
                  >
                    {isFetchingNextPage ? (
                      <>
                        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      "Load More"
                    )}
                  </Button>
                </div>
              )}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Notifications</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedIds.size} notification
              {selectedIds.size !== 1 ? "s" : ""}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isBulkDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkDelete}
              disabled={isBulkDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isBulkDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
