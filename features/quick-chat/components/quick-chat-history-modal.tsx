"use client";

import { format } from "date-fns";
import { MessageSquare, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useConversationsContext } from "@/context/conversations-context";
import { cn } from "@/lib/utils";
import { ConversationListItem } from "@/types/aisha-chat";
import { parseBackendTimestamp } from "@/utils/date";

interface QuickChatHistoryModalProps {
  numberOfAssistantMessages: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectConversation: (conversationId: number) => void;
  onNewConversation: () => void;
}

export function QuickChatHistoryModal({
  numberOfAssistantMessages,
  open,
  onOpenChange,
  onSelectConversation,
  onNewConversation,
}: QuickChatHistoryModalProps) {
  const { conversations, isLoading, loadConversations } = useConversationsContext();
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (numberOfAssistantMessages === 1) {
      loadConversations();
    }
  }, [loadConversations, numberOfAssistantMessages]);

  const filteredConversations = useMemo(() => {
    if (!search.trim()) return conversations;
    const term = search.toLowerCase();
    return conversations.filter((conv) => conv.conversationTitle.toLowerCase().includes(term));
  }, [conversations, search]);

  const handleSelectConversation = (conv: ConversationListItem) => {
    onSelectConversation(conv.mustardConversationId);
    onOpenChange(false);
  };

  const handleNewConversation = () => {
    onNewConversation();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" aria-label="Quick chat history" data-testid="quick-chat-history-modal">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">Chat History</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3 mt-1">
          {/* Search + New conversation */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
              <Input
                placeholder="Search conversations..."
                className="pl-9 h-9 rounded-xl bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/30"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-testid="quick-chat-history-search"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl shrink-0 hover:bg-primary/5 hover:border-primary/30 hover:text-primary transition-all duration-200"
              onClick={handleNewConversation}
              aria-label="Start new conversation"
              data-testid="quick-chat-history-new-conversation"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Conversations list */}
          <ScrollArea className="h-72">
            {isLoading ? (
              <div className="flex flex-col gap-2 px-1 py-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-14 rounded-xl bg-muted/50 animate-pulse" />
                ))}
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <MessageSquare className="w-8 h-8 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">
                  {search ? "No conversations match your search." : "No conversations yet."}
                </p>
              </div>
            ) : (
              <div className="space-y-1 px-0.5">
                {filteredConversations.map((conv) => {
                  const createdAt = parseBackendTimestamp(conv.createdAt || "");
                  const formattedDate = format(createdAt, "MMM d, yyyy 'at' h:mm a");
                  return (
                    <button
                      key={conv.mustardConversationId}
                      type="button"
                      onClick={() => handleSelectConversation(conv)}
                      className={cn(
                        "w-full text-left px-3 py-2.5 rounded-xl text-sm cursor-pointer transition-all duration-200",
                        "hover:bg-black/[0.03] dark:hover:bg-white/[0.06]",
                        "active:scale-[0.99]",
                      )}
                      data-testid="quick-chat-history-item"
                    >
                      <span className="line-clamp-1 font-medium text-foreground">{conv.conversationTitle}</span>
                      <span className="text-[11px] text-muted-foreground/60 mt-0.5 block">{formattedDate}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
