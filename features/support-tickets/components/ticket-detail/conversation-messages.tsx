"use client";

import { Loader2 } from "lucide-react";
import { ROLES } from "@/constants/auth/roles";
import { useAuth } from "@/context/auth/auth-context";
import { TicketMessage } from "@/features/support-tickets/types";
import { formatDateTime } from "@/utils/date";

/**
 * The admin user ID in the backend system.
 * All admin messages have createdBy === ADMIN_USER_ID.
 * This is a backend convention — if it changes, update this constant.
 */
const ADMIN_USER_ID = 1;

interface ConversationMessagesProps {
  messages: TicketMessage[];
  isLoading: boolean;
  userNames?: Record<number, string>;
}

export function ConversationMessages({ messages, isLoading, userNames }: ConversationMessagesProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.Admin || user?.role === ROLES.SuperAdmin;

  // Get current user's numeric ID from JWT nameid field
  // The backend uses numeric IDs for createdBy, and JWT nameid contains this ID
  const currentUserId = (() => {
    if (typeof window === "undefined") return undefined;
    try {
      const token = localStorage.getItem("BENTO_AUTH_TOKEN");
      if (!token) return undefined;
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.nameid ? Number(payload.nameid) : undefined;
    } catch {
      return undefined;
    }
  })();

  const getSenderName = (message: TicketMessage): string => {
    if (message.createdBy === ADMIN_USER_ID) return "Admin";
    if (userNames && userNames[message.createdBy]) return userNames[message.createdBy];
    return `User #${message.createdBy}`;
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">No messages yet</p>
          <p className="mt-1 text-xs text-muted-foreground">Start the conversation below</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {messages.map((message) => {
        // Identify if message is from current user by comparing createdBy with JWT nameid
        // Admin users: createdBy === 1 (ADMIN_USER_ID)
        // Non-admin users: createdBy matches their JWT nameid (converted to number)
        const isFromCurrentUser = isAdmin
          ? message.createdBy === ADMIN_USER_ID
          : currentUserId !== undefined && message.createdBy === currentUserId;
        const senderName = getSenderName(message);

        return (
          <div
            key={message.ticketMessageId}
            className={`flex flex-col ${isFromCurrentUser ? "items-end" : "items-start"}`}
          >
            <p className="mb-1 text-xs font-medium text-muted-foreground">{isFromCurrentUser ? "Me" : senderName}</p>
            <div
              className={`max-w-[75%] px-4 py-3 ${
                isFromCurrentUser
                  ? "bg-primary text-white rounded-2xl rounded-tr-none"
                  : "bg-muted text-foreground rounded-2xl rounded-tl-none"
              }`}
            >
              <p className="whitespace-pre-wrap break-words text-sm">{message.message}</p>
              <p className={`mt-2 text-right text-xs ${isFromCurrentUser ? "text-white/80" : "text-muted-foreground"}`}>
                {formatDateTime(message.createdAt)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
