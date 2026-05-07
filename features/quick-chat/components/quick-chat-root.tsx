"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useQuickChat } from "@/context/quick-chat-context";
import { QuickChatPanel } from "./quick-chat-panel";

function QuickChatRoot() {
  const pathname = usePathname();
  const isAishaAi = pathname.includes("/aisha-ai");
  const { setActiveConversationId, close } = useQuickChat();

  // Close quick chat and clear active conversation when on aisha ai page
  useEffect(() => {
    if (isAishaAi) {
      close();
      setActiveConversationId(null);
    }
  }, [isAishaAi, close, setActiveConversationId]);

  if (isAishaAi) return null;

  return <QuickChatPanel />;
}

export default QuickChatRoot;
