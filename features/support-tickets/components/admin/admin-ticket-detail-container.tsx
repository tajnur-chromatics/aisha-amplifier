"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/auth/auth-context";
import { ConversationMessages } from "@/features/support-tickets/components/ticket-detail/conversation-messages";
import { MessageInput } from "@/features/support-tickets/components/ticket-detail/message-input";
import { TicketDetailSkeleton } from "@/features/support-tickets/components/ticket-detail/ticket-detail-skeleton";
import { TypingIndicator } from "@/features/support-tickets/components/ticket-detail/typing-indicator";
import { useInfiniteTicketMessages } from "@/features/support-tickets/hooks/use-infinite-ticket-messages";
import { useTicketById } from "@/features/support-tickets/hooks/use-ticket-by-id";
import { useTicketMessageUsers } from "@/features/support-tickets/hooks/use-ticket-message-users";
import {
  getTicketSignalRService,
  resetTicketSignalRService,
} from "@/features/support-tickets/services/ticket-signalr.service";
import type { TicketMessage } from "@/features/support-tickets/types";
import type { SignalRConnectionState, TicketMessageResponse } from "@/features/support-tickets/types/ticket-signalr";
import { AdminTicketInfoSidebar } from "./admin-ticket-info-sidebar";

interface AdminTicketDetailContainerProps {
  ticketId: number;
}

export default function AdminTicketDetailContainer({ ticketId }: AdminTicketDetailContainerProps) {
  const router = useRouter();
  const { user } = useAuth();
  const messagePageSize = 20;

  // Fetch ticket details
  const { data: ticket, isLoading: ticketLoading, refetch: refetchTicket } = useTicketById(ticketId);

  // Fetch messages with infinite scroll
  const {
    messages,
    isLoading: messagesLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch: refetchMessages,
  } = useInfiniteTicketMessages({
    TicketId: ticketId,
    PageSize: messagePageSize,
  });

  // --- SignalR State ---
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "connecting" | "disconnected">("disconnected");
  const [realtimeMessages, setRealtimeMessages] = useState<TicketMessage[]>([]);
  const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Reset SignalR singleton when auth user changes (e.g. different user logs in without reload)
  useEffect(() => {
    return () => {
      resetTicketSignalRService();
    };
  }, [user?.id]);

  // Initialize SignalR for real-time updates
  useEffect(() => {
    const service = getTicketSignalRService();

    // Listen for connection state changes
    const unsubConnection = service.on("connectionStateChanged", (state: SignalRConnectionState) => {
      if (state === "Connected") setConnectionStatus("connected");
      else if (state === "Connecting" || state === "Reconnecting") setConnectionStatus("connecting");
      else setConnectionStatus("disconnected");
    });

    // Listen for new messages
    const unsubMessage = service.on("ticketMessageReceived", (data: TicketMessageResponse & Partial<TicketMessage>) => {
      setRealtimeMessages((prev) => {
        // Backend may send with either TicketMessageResponse or TicketMessage property names.
        // Use ?? to safely resolve both variants.
        const normalized: TicketMessage = {
          ticketMessageId: data.ticketMessageId ?? data.messageId,
          message: data.message ?? data.content ?? "",
          seen: data.seen ?? data.isSeen,
          ticketId: data.ticketId,
          createdAt: data.createdAt,
          createdBy: data.createdBy ?? data.senderId,
        };
        // Deduplicate
        if (prev.some((msg) => msg.ticketMessageId === normalized.ticketMessageId)) {
          return prev;
        }
        return [...prev, normalized];
      });
    });

    // Listen for typing indicator
    const unsubTyping = service.on("ticketTypingIndicator", (data: { isTyping: boolean }) => {
      setIsOtherUserTyping(data.isTyping);
    });

    // Connect and join ticket room
    service
      .connect()
      .then(() => service.joinTicket(ticketId))
      .catch((error) => {
        console.error("[SignalR] Connection error:", error);
      });

    return () => {
      service.leaveTicket(ticketId).catch((err) => {
        console.error("[SignalR] Leave ticket error:", err);
      });
      unsubConnection();
      unsubMessage();
      unsubTyping();
    };
  }, [ticketId]);

  // Clear real-time state when switching tickets
  useEffect(() => {
    setRealtimeMessages([]);
    setIsOtherUserTyping(false);
    setConnectionStatus("disconnected");
  }, [ticketId]);

  // Merge historical (REST) + real-time (SignalR) messages, deduplicated and sorted
  const sortedMessages = useMemo(() => {
    const seen = new Set<number>();
    const all = [...messages, ...realtimeMessages].filter((msg) => {
      if (seen.has(msg.ticketMessageId)) return false;
      seen.add(msg.ticketMessageId);
      return true;
    });
    return all.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [messages, realtimeMessages]);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback((behavior: ScrollBehavior = "instant") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  useEffect(() => {
    if (sortedMessages.length > 0 || isOtherUserTyping) {
      scrollToBottom(isOtherUserTyping ? "smooth" : "instant");
    }
  }, [sortedMessages.length, isOtherUserTyping, scrollToBottom]);

  // Extract unique non-admin user IDs from messages for name resolution
  const userIds = useMemo(() => {
    const ids = sortedMessages.filter((m) => m.createdBy !== 1).map((m) => m.createdBy);
    return [...new Set(ids)];
  }, [sortedMessages]);

  const { data: userNames } = useTicketMessageUsers(userIds);

  const handleBack = () => {
    router.push("/admin/support-tickets");
  };

  const handleTicketUpdated = () => {
    refetchTicket();
  };

  const handleMessageSent = useCallback(() => {
    // Refetch messages to ensure the sent message appears in the UI.
    // When SignalR is connected, the real-time handler also delivers the
    // message — the useMemo dedup by ticketMessageId handles any overlap.
    refetchMessages();
    scrollToBottom();
  }, [refetchMessages, scrollToBottom]);

  const connectionColor =
    connectionStatus === "connected"
      ? "bg-green-500"
      : connectionStatus === "connecting"
        ? "bg-yellow-500 animate-pulse"
        : "bg-red-500";
  const connectionLabel =
    connectionStatus === "connected"
      ? "Connected"
      : connectionStatus === "connecting"
        ? "Connecting..."
        : "Disconnected";

  if (ticketLoading) {
    return <TicketDetailSkeleton />;
  }

  if (!ticket) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-medium">Ticket not found</p>
          <button onClick={handleBack} className="mt-4 text-sm text-primary hover:underline">
            Back to tickets
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with back button */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleBack}
          className="flex h-10 w-10 items-center justify-center rounded-lg border bg-background hover:bg-muted transition-colors"
          aria-label="Back to tickets"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ticket #{ticket.ticketId}</h1>
          <p className="text-sm text-muted-foreground">{ticket.title}</p>
        </div>
      </div>

      {/* Main Content - Two Column Layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Left Sidebar - Ticket Info */}
        <div className="lg:col-span-1">
          <AdminTicketInfoSidebar ticket={ticket} onTicketUpdated={handleTicketUpdated} />
        </div>

        {/* Right Section - Conversation */}
        <div className="lg:col-span-2">
          <div className="flex h-[calc(100vh-12rem)] flex-col rounded-xl border bg-card">
            {/* Header with connection status */}
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h2 className="text-lg font-semibold">Messages</h2>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${connectionColor}`} />
                <span className="text-xs text-muted-foreground">{connectionLabel}</span>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4">
              {/* Load Older Messages Button */}
              {hasNextPage && (
                <div className="mb-4 flex justify-center">
                  <button
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="rounded-lg border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                    data-testid="load-older-messages-button"
                  >
                    {isFetchingNextPage ? "Loading..." : "Load Older Messages"}
                  </button>
                </div>
              )}
              <ConversationMessages messages={sortedMessages} isLoading={messagesLoading} userNames={userNames} />
              {/* Typing indicator inside scroll area */}
              {isOtherUserTyping && (
                <div className="mt-2">
                  <TypingIndicator />
                </div>
              )}
              {/* Scroll anchor */}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="border-t p-4">
              <MessageInput ticketId={ticketId} onMessageSent={handleMessageSent} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
