"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { VisuallyHidden } from "react-aria-components";
import { SignalRStatusIndicator } from "@/components/signalr-status-indicator";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useSignalRContext } from "@/context/signalr-context";
import ConversationSidebar from "@/features/content-assistant/components/conversation-sidebar";

interface ChatLayoutWrapperProps {
  currentConvId?: string;
  children: React.ReactNode;
}

/**
 * Chat Layout Wrapper
 *
 * Provides a responsive two-column layout for the chat interface:
 * - Left: Chat content (main area)
 * - Right: Sidebar for conversation history (visible on desktop, Sheet on mobile)
 */
export function ChatLayoutWrapper({ currentConvId, children }: ChatLayoutWrapperProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { connectionState, connect } = useSignalRContext();

  return (
    <div className="h-[calc(100vh-102px)] w-full relative">
      {/* Mobile toggle button - Now on LEFT side */}
      <Button
        variant="default"
        className="fixed top-17 sm:top-20 left-2 sm:left-4 z-40 lg:hidden"
        onClick={() => setIsSidebarOpen(true)}
        aria-label="Open conversation history"
      >
        <Menu className="h-4 w-4" />
      </Button>

      {/* Main container with Figma styles - wraps both chat and sidebar */}
      <div className="mb-0 h-full rounded-xl bg-background/20 shadow-[0.125rem_0.125rem_0.625rem_0rem_rgba(31,38,62,0.05)] flex overflow-hidden">
        {/* Desktop Sidebar - Now on LEFT side */}
        <aside className="hidden lg:block w-70 xl:w-80 border-r border-border bg-white dark:bg-[#1a1c25]">
          <ConversationSidebar currentConvId={currentConvId} />
        </aside>

        {/* Main conversation area */}
        <div className="flex-1 flex flex-col relative">
          <SignalRStatusIndicator
            connectionState={connectionState}
            onReconnect={connect}
            className="absolute top-3 right-3 z-10"
          />
          {children}
        </div>
      </div>

      {/* Mobile Sidebar (Sheet) - Now slides from LEFT */}
      <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
        <SheetContent
          side="left"
          className="
            w-80 p-0
            [&>button]:hidden
          "
        >
          <VisuallyHidden>
            <SheetTitle>Chat History</SheetTitle>
          </VisuallyHidden>

          <ConversationSidebar currentConvId={currentConvId} onClose={() => setIsSidebarOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
