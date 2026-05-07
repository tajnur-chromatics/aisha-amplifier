import { ArrowUp } from "lucide-react";
import Link from "next/link";
import { memo, useEffect, useRef } from "react";
import { BrandModeSettingsDropdown } from "@/components/chat/brand-mode-settings-dropdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useOutOfCredits } from "@/features/billing/hooks/use-out-of-credits";

interface QuickChatInputProps {
  isSubmitting: boolean;
  prompt: string;
  setPrompt: (v: string) => void;
  onSend: (v: string) => void;
  brandMode: boolean;
  setBrandMode: (value: boolean) => void;
}

function QuickChatInput({ isSubmitting, prompt, setPrompt, onSend, brandMode, setBrandMode }: QuickChatInputProps) {
  const { isOutOfCredits, isCreditLoading } = useOutOfCredits();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isInputDisabled = isSubmitting || (isOutOfCredits && !isCreditLoading);

  // Auto-focus when submitting state changes from true to false
  useEffect(() => {
    if (!isSubmitting) {
      const timer = setTimeout(() => {
        textareaRef.current?.focus();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isSubmitting]);

  const canSend = prompt.trim().length > 0 && !isInputDisabled;

  return (
    <div className="px-3 pb-3 pt-2 shrink-0">
      {isOutOfCredits && !isCreditLoading && (
        <div
          className="flex items-center justify-between gap-2 mb-2 rounded-xl bg-destructive/10 border border-destructive/20 px-3 py-2 text-xs"
          data-testid="no-credits-banner"
        >
          <span className="text-destructive font-medium leading-tight">You&apos;ve used all your credits.</span>
          <Link
            href="/billing"
            className="shrink-0 rounded-lg bg-destructive px-2.5 py-1 text-[11px] font-semibold text-destructive-foreground hover:bg-destructive/90 transition-colors"
            data-testid="buy-credits-link"
          >
            Buy Credits
          </Link>
        </div>
      )}

      <div className="flex items-end gap-2 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-white/[0.04] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_8px_-2px_rgba(0,0,0,0.2)] px-3 py-2 transition-shadow duration-200 focus-within:shadow-[0_2px_16px_-4px_rgba(0,0,0,0.1)] dark:focus-within:shadow-[0_2px_16px_-4px_rgba(0,0,0,0.3)] focus-within:border-primary/20">
        {/* Settings Dropdown (Brand Mode toggle) */}
        <BrandModeSettingsDropdown
          brandMode={brandMode}
          setBrandMode={setBrandMode}
          variant="square"
          triggerClassName="mb-0.5"
          dotRingClassName="ring-white dark:ring-[#1a1a1a]"
          triggerTestId="quick-chat-settings-trigger"
          rowTestId="quick-chat-brand-mode-row"
          switchTestId="quick-chat-brand-mode-switch"
          disabled={isInputDisabled}
        />

        <Textarea
          ref={textareaRef}
          value={prompt}
          aria-label="Enter your content prompt"
          aria-describedby="prompt-description"
          data-testid="quick-chat-input"
          placeholder={
            isInputDisabled && isOutOfCredits
              ? "Add credits to continue..."
              : isSubmitting
                ? "Sending..."
                : "Ask anything..."
          }
          className="min-h-9 max-h-28 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 px-1 py-1.5 text-sm placeholder:text-muted-foreground/50"
          rows={1}
          disabled={isInputDisabled}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (!canSend) return;
              onSend(prompt);
            }
          }}
        />
        <Button
          type="button"
          variant="default"
          size="icon"
          aria-label="Send message"
          data-testid="quick-chat-send"
          disabled={!canSend}
          className="shrink-0 w-8 h-8 rounded-xl mb-0.5"
          onClick={(e) => {
            e.preventDefault();
            if (!canSend) return;
            onSend(prompt);
          }}
        >
          <ArrowUp className="w-4 h-4" strokeWidth={2.5} />
        </Button>
      </div>
      <p className="text-[10px] text-muted-foreground/40 text-center mt-1.5 select-none">Shift + Enter for new line</p>
    </div>
  );
}

export default memo(QuickChatInput);
