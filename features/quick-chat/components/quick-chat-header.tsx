"use client";

import { ChevronDown, Maximize2, Minimize2, Plus, X } from "lucide-react";
import { memo, useEffect, useState } from "react";
import AishaLogoShort from "@/assets/logos/aisha-logo-short";
import { SignalRStatusIndicator } from "@/components/signalr-status-indicator";
import { Button } from "@/components/ui/button";
import { useConversationsContext } from "@/context/conversations-context";
import { useSignalRContext } from "@/context/signalr-context";
import { ConversationListItem } from "@/types/aisha-chat";

interface QuickChatHeaderProps {
  isMobile: boolean;
  isExpanded: boolean;
  activeConversationId: number | null;
  onToggle: () => void;
  onNewConversation: () => void;
  onChatHistoryClick: (v: boolean) => void;
  close: () => void;
}

function QuickChatHeader({
  isMobile,
  isExpanded,
  activeConversationId,
  onToggle,
  onNewConversation,
  onChatHistoryClick,
  close,
}: QuickChatHeaderProps) {
  const { conversations } = useConversationsContext();
  const { connectionState, connect } = useSignalRContext();
  const [activeConversation, setActiveConversation] = useState<ConversationListItem | null>(null);

  useEffect(() => {
    if (activeConversationId != null && conversations.length) {
      const conversation = conversations.find((c) => c.mustardConversationId === activeConversationId);
      setActiveConversation(conversation ? conversation : null);
    } else {
      setActiveConversation(null);
    }
  }, [activeConversationId, conversations]);

  return (
    <div className="flex items-center gap-2 px-3 py-2.5 border-b border-black/[0.04] dark:border-white/[0.06] shrink-0">
      {/* AI Avatar */}
      <div className="relative w-8 h-8 rounded-full flex items-center justify-center shrink-0">
        <span
          className="absolute inset-0 rounded-full"
          style={{
            padding: "1.5px",
            background: "linear-gradient(135deg, #1877F2 0%, #FF004F 50%, #FF33D6 100%)",
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />
        <AishaLogoShort className="w-5 h-5" />
      </div>

      {/* Title area */}
      <button
        type="button"
        className="flex flex-1 items-center gap-1.5 text-sm font-semibold cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.06] px-2 py-1.5 rounded-lg min-w-0 transition-colors duration-200"
        onClick={() => onChatHistoryClick(true)}
        data-testid="quick-chat-history-button"
      >
        <div className="flex flex-col min-w-0">
          <span className="truncate text-foreground leading-tight" data-testid="quick-chat-title">
            {activeConversation ? activeConversation.conversationTitle : "New Conversation"}
          </span>
        </div>
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      </button>

      {/* Controls */}
      <div className="flex items-center gap-0.5">
        <SignalRStatusIndicator connectionState={connectionState} onReconnect={connect} />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg transition-all duration-200 hover:scale-105 hover:text-primary"
          onClick={onNewConversation}
          aria-label="Start new quick chat"
          data-testid="quick-chat-new-chat"
        >
          <Plus className="h-4 w-4" />
        </Button>

        {!isMobile && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg transition-all duration-200 hover:scale-105"
            onClick={onToggle}
            aria-label={isExpanded ? "Exit full-screen" : "Enter full-screen"}
            data-testid="quick-chat-expand-toggle"
          >
            {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg transition-all duration-200 hover:scale-105 hover:text-destructive"
          onClick={close}
          aria-label="Close quick chat"
          data-testid="quick-chat-close"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export default memo(QuickChatHeader);
