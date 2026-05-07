"use client";

import { format } from "date-fns";
import { Bell } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { NotificationDialog } from "@/features/notifications/components/notification-dialog";
import { NotificationSheet } from "@/features/notifications/components/notification-sheet";
import { useClearAllNotifications } from "@/features/notifications/hooks/use-clear-notification";
import { useNotifications } from "@/features/notifications/hooks/use-notifications";
import { Notification } from "@/features/notifications/types/notification-types";
import { ensureUtcTimestamp } from "@/utils/date";

export function NotificationBell() {
  // Fetch all notifications (15 items)
  const {
    notifications: allNotifications,
    pagination: allPagination,
    isLoading: isLoadingAll,
  } = useNotifications({
    pageNumber: 1,
    pageSize: 15,
  });

  // Fetch unread notifications (15 items + accurate count)
  const {
    notifications: unreadNotifications,
    pagination: unreadPagination,
    isLoading: isLoadingUnread,
  } = useNotifications({
    pageNumber: 1,
    pageSize: 15,
    isRead: false,
  });

  const { clearAllNotifications, isClearing } = useClearAllNotifications();

  // Use server-side unread count
  const totalUnreadCount = unreadPagination?.totalItems || 0;

  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  // Use pagination data from server
  const totalCount = allPagination?.totalItems || 0;

  const handleNotificationClick = (notification: Notification) => {
    setSelectedNotification(notification);
    setDialogOpen(true);
    setIsPopoverOpen(false);
  };

  const handleViewAll = () => {
    setIsPopoverOpen(false);
    setSheetOpen(true);
  };

  const handleNavigate = () => {
    setIsPopoverOpen(false);
    setSheetOpen(false);
    setDialogOpen(false);
  };

  return (
    <>
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <button className="relative h-11 w-11 flex justify-center items-center bg-white hover:bg-primary/10 dark:bg-gray-700 dark:hover:bg-primary rounded-full shadow-sm cursor-pointer transition-colors duration-300 dark:hover:text-accent">
            <Bell className="h-5 w-5" />
            {totalUnreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-xs font-medium">
                {totalUnreadCount > 99 ? "99+" : totalUnreadCount}
              </span>
            )}
            <span className="sr-only">Toggle notifications</span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="end">
          <div className="grid gap-4">
            <div className="space-y-2">
              <h4 className="font-medium leading-none">Notifications</h4>
              <p className="text-sm text-muted-foreground">
                {totalUnreadCount > 0 ? (
                  <>
                    You have{" "}
                    <span className="font-semibold text-sky-600">
                      {totalUnreadCount > 99 ? "99+" : totalUnreadCount} unread
                    </span>{" "}
                    notification{totalUnreadCount !== 1 ? "s" : ""}.
                  </>
                ) : totalCount > 0 ? (
                  "All caught up! No unread notifications."
                ) : (
                  "No notifications yet."
                )}
              </p>
            </div>
            <Separator />
            <ScrollArea className="h-[300px] -mx-1">
              <div className="grid gap-2 px-1">
                {isLoadingAll ? (
                  <p className="text-sm text-muted-foreground">Loading...</p>
                ) : allNotifications && allNotifications?.length > 0 ? (
                  allNotifications?.map((notification) => (
                    <div
                      key={notification.notificationId}
                      onClick={() => handleNotificationClick(notification)}
                      className="grid grid-cols-[25px_1fr] items-start pb-3 last:pb-0 cursor-pointer hover:bg-accent/50 rounded-md p-2 -m-2 transition-colors"
                    >
                      <span
                        className={`flex h-2 w-2 translate-y-1 rounded-full ${
                          !notification.isRead ? "bg-sky-500" : "bg-muted"
                        }`}
                      />
                      <div className="space-y-1">
                        <p
                          className={`text-sm leading-none line-clamp-2 ${
                            !notification.isRead ? "font-semibold" : "font-normal text-muted-foreground"
                          }`}
                        >
                          {notification.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(ensureUtcTimestamp(notification.createdAt)), "MMM d, h:mm a")}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No notifications yet.</p>
                )}
              </div>
            </ScrollArea>
            {totalCount > 0 && (
              <>
                <Separator />
                <div className={totalCount >= 1 ? "grid grid-cols-2 gap-2" : "grid grid-cols-1"}>
                  {totalCount >= 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="justify-start p-0 h-auto text-primary w-full"
                      onClick={handleViewAll}
                    >
                      View all notifications
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => clearAllNotifications()}
                    disabled={isClearing || totalCount === 0}
                    className="h-8 text-red-500 w-full"
                  >
                    Mark as Read
                  </Button>
                </div>
              </>
            )}
          </div>
        </PopoverContent>
      </Popover>

      <NotificationSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onNotificationClick={(notification) => {
          setSelectedNotification(notification);
          setDialogOpen(true);
        }}
        allNotifications={allNotifications}
        allPagination={allPagination}
        unreadNotifications={unreadNotifications}
        unreadPagination={unreadPagination}
        isLoadingAll={isLoadingAll}
        isLoadingUnread={isLoadingUnread}
        totalUnreadCount={totalUnreadCount}
      />

      <NotificationDialog
        notification={selectedNotification}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onNavigate={handleNavigate}
      />
    </>
  );
}
