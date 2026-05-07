import { ReactNode } from "react";
import { ChatLayoutWrapper } from "@/features/content-assistant/components/chat-layout-wrapper";

interface ConversationLayoutProps {
  children: ReactNode;
  params: Promise<{
    conv_id: string;
  }>;
}

export default async function ConversationLayout({
  children,
  params,
}: ConversationLayoutProps) {
  const { conv_id } = await params;

  return <ChatLayoutWrapper currentConvId={conv_id}>{children}</ChatLayoutWrapper>;
}
