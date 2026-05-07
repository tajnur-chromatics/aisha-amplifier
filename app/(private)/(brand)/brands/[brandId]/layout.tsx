import { redirect } from "next/navigation";
import { ReactNode } from "react";
import { ConversationsProvider } from "@/context/conversations-context";

import { SignalRProvider } from "@/context/signalr-context";
import { ConnectPagesGate } from "@/features/onboarding/components/connect-pages-gate";
import QuickChatRoot from "@/features/quick-chat/components/quick-chat-root";

interface BrandLayoutProps {
  children: ReactNode;
  params: Promise<{ brandId: string }>;
}

export default async function BrandLayout({ children, params }: BrandLayoutProps) {
  const { brandId } = await params;

  if (!brandId || isNaN(Number(brandId))) {
    redirect("/brands");
  }

  return (
    <SignalRProvider>
      <ConversationsProvider>
        <div className="flex sm:gap-3 relative">
          <ConnectPagesGate>
            <div className="flex-1">{children}</div>
          </ConnectPagesGate>
          <QuickChatRoot />
        </div>
      </ConversationsProvider>
    </SignalRProvider>
  );
}
