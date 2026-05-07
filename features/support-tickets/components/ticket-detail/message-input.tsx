"use client";

import { Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCreateTicketMessage } from "@/features/support-tickets/hooks/use-create-ticket-message";
import { getTicketSignalRService } from "@/features/support-tickets/services/ticket-signalr.service";
import { getErrorMessage } from "@/utils/error";

interface MessageInputProps {
  ticketId: number;
  onMessageSent: () => void;
}

// Debounce thresholds for typing indicator
const TYPING_START_DELAY = 300; // ms before sending Typing(true)
const TYPING_STOP_DELAY = 2000; // ms of inactivity before sending Typing(false)

export function MessageInput({ ticketId, onMessageSent }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const createMessageMutation = useCreateTicketMessage();
  const typingStartTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingStopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasSentTypingStart = useRef(false);

  // Notify SignalR that user started typing (debounced)
  const notifyTypingStart = () => {
    if (typingStartTimer.current) clearTimeout(typingStartTimer.current);
    typingStartTimer.current = setTimeout(() => {
      const service = getTicketSignalRService();
      if (service.isConnected()) {
        service.setTyping(ticketId, true).catch(() => {});
        hasSentTypingStart.current = true;
      }
    }, TYPING_START_DELAY);

    // Reset the stop timer each time user types
    if (typingStopTimer.current) clearTimeout(typingStopTimer.current);
    typingStopTimer.current = setTimeout(() => {
      notifyTypingStop();
    }, TYPING_STOP_DELAY);
  };

  // Notify SignalR that user stopped typing
  const notifyTypingStop = () => {
    if (!hasSentTypingStart.current) return;
    const service = getTicketSignalRService();
    if (service.isConnected()) {
      service.setTyping(ticketId, false).catch(() => {});
      hasSentTypingStart.current = false;
    }
  };

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (typingStartTimer.current) clearTimeout(typingStartTimer.current);
      if (typingStopTimer.current) clearTimeout(typingStopTimer.current);
      notifyTypingStop();
    };
    // notifyTypingStop is intentionally omitted from deps: including it would
    // re-register the cleanup on every render, defeating the unmount-only intent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = async () => {
    const trimmed = message.trim();
    if (!trimmed) {
      toast.error("Message cannot be empty");
      return;
    }

    setIsSending(true);

    try {
      // Send via SignalR for real-time delivery
      const service = getTicketSignalRService();
      if (service.isConnected()) {
        await service.sendMessage(ticketId, trimmed);
        setMessage("");
        onMessageSent();
        // Stop typing indicator when message is sent
        notifyTypingStop();
      } else {
        // Fallback to REST API if SignalR is not connected
        console.warn("[SignalR] Not connected, falling back to REST API");
        await new Promise<void>((resolve, reject) => {
          createMessageMutation.mutate(
            { ticketId, message: trimmed },
            {
              onSuccess: () => {
                setMessage("");
                onMessageSent();
                resolve();
              },
              onError: (error) => {
                reject(error);
              },
            },
          );
        });
      }
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      toast.error(errorMessage || "Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    // Only trigger typing indicator if there's content
    if (e.target.value.trim()) {
      notifyTypingStart();
    }
  };

  return (
    <div className="rounded-xl border bg-background">
      <div className="p-3">
        <Textarea
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          className="min-h-[80px] max-h-[200px] w-full resize-none border-0 bg-transparent p-2 text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
          disabled={isSending}
          rows={3}
        />
      </div>
      <div className="border-t p-3">
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Press Enter to send, Shift+Enter for new line</p>
          <Button onClick={handleSend} disabled={isSending || !message.trim()} className="rounded-lg" size="sm">
            {isSending ? (
              <>
                <div className="mr-2 h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Sending...
              </>
            ) : (
              <>
                <Send className="mr-2 h-3 w-3" />
                Send
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
