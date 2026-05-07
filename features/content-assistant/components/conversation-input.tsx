import Link from "next/link";
import { FormEvent, KeyboardEvent, useEffect, useRef } from "react";
import SendIcon from "@/assets/icons/icons-v2/send-icon";
import { BrandModeSettingsDropdown } from "@/components/chat/brand-mode-settings-dropdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useOutOfCredits } from "@/features/billing/hooks/use-out-of-credits";
import PageContextBadge from "./page-context-badge";

interface ConversationInputProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  isSubmitting: boolean;
  onSubmit: (prompt: string) => void;
  userPageTokenId?: number | null;
  brandMode: boolean;
  setBrandMode: (value: boolean) => void;
}

export default function ConversationInput({
  prompt,
  setPrompt,
  isSubmitting,
  onSubmit,
  userPageTokenId,
  brandMode,
  setBrandMode,
}: ConversationInputProps) {
  const { isOutOfCredits, isCreditLoading } = useOutOfCredits();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const wasSubmittingRef = useRef(false);

  // Focus textarea after submission completes (isSubmitting: true → false)
  useEffect(() => {
    if (wasSubmittingRef.current && !isSubmitting) {
      textareaRef.current?.focus();
    }
    wasSubmittingRef.current = isSubmitting;
  }, [isSubmitting]);

  const isInputDisabled = isSubmitting || (isOutOfCredits && !isCreditLoading);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isInputDisabled) return;
    onSubmit(prompt);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter without Shift = Send message
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (prompt.trim() && !isInputDisabled) {
        onSubmit(prompt);
      }
    }
    // Shift + Enter = New line (default behavior, no need to handle)
  };

  return (
    <div className="w-full flex flex-col gap-2">
      {isOutOfCredits && !isCreditLoading && (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-center justify-between gap-3 rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-2.5 text-sm"
          data-testid="no-credits-banner"
        >
          <span className="text-destructive font-medium">
            You&apos;ve used all your credits. Top up to keep chatting.
          </span>
          <Link
            href="/billing"
            className="shrink-0 rounded-lg bg-destructive px-3 py-1.5 text-xs font-semibold text-destructive-foreground hover:bg-destructive/90 transition-colors"
            data-testid="buy-credits-link"
          >
            Buy Credits
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="w-full chat-gradient-border rounded-2xl">
        <div className="relative bg-card rounded-2xl border-0 backdrop-blur-[30px] min-h-17 p-3.5 flex items-center transition-colors overflow-hidden">
          {/* Page Context Badge - shows which page this conversation is associated with */}
          <PageContextBadge userPageTokenId={userPageTokenId ?? null} />

          {/* Settings Dropdown (Brand Mode toggle) */}
          <BrandModeSettingsDropdown
            brandMode={brandMode}
            setBrandMode={setBrandMode}
            variant="round"
            triggerTestId="conversation-settings-trigger"
            rowTestId="brand-mode-dropdown-row"
            switchTestId="brand-mode-switch"
            disabled={isInputDisabled}
          />

          {/* Textarea */}
          <Textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isOutOfCredits && !isCreditLoading ? "Add credits to continue..." : "Write message..."}
            className="flex-1 min-h-0 max-h-[120px] min-w-0 resize-none rounded-2xl border-0 bg-transparent! mx-3 py-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-[1rem] leading-[140%] tracking-[0%] placeholder:text-muted-foreground shadow-none break-all"
            aria-label="Write your message"
            disabled={isInputDisabled}
            rows={1}
          />

          {/* Send Button */}
          <div className="send-gradient-border rounded-full">
            <div>
              <Button
                variant={"ghost"}
                type="submit"
                disabled={!prompt.trim() || isInputDisabled}
                className="rounded-full shrink-0"
                aria-label="Send message"
              >
                <SendIcon className="h-4 w-4" aria-hidden="true" /> Send
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
