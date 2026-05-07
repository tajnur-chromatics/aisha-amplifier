import { ChatLayoutWrapper } from "./chat-layout-wrapper";
import InitialScreen from "./initial-screen";

interface ContentAssistantPresentationProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  isSubmitting: boolean;
  onSubmit: (prompt: string) => void;
  onQuickAction: (actionPrompt: string) => void;
  brandMode: boolean;
  setBrandMode: (value: boolean) => void;
}

export default function ContentAssistantPresentation({
  prompt,
  setPrompt,
  isSubmitting,
  onSubmit,
  onQuickAction,
  brandMode,
  setBrandMode,
}: ContentAssistantPresentationProps) {
  return (
    <ChatLayoutWrapper>
      <InitialScreen
        prompt={prompt}
        setPrompt={setPrompt}
        isSubmitting={isSubmitting}
        onSubmit={onSubmit}
        onQuickAction={onQuickAction}
        brandMode={brandMode}
        setBrandMode={setBrandMode}
      />
    </ChatLayoutWrapper>
  );
}
