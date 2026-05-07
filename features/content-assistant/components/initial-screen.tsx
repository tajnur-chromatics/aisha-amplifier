"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, KeyboardEvent } from "react";
import MagicSparkle from "@/assets/icons/icons-v2/magic-sparkle";
import SendIcon from "@/assets/icons/icons-v2/send-icon";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useOutOfCredits } from "@/features/billing/hooks/use-out-of-credits";
import { aiTrainingCtaActions, aishaCtaActions } from "@/features/content-assistant/data/cta-actions";
import { useShowAiTraining } from "@/hooks/use-show-ai-training";
import { cn } from "@/lib/utils";

interface InitialScreenProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  isSubmitting: boolean;
  onSubmit: (prompt: string) => void;
  onQuickAction: (actionPrompt: string) => void;
  brandMode: boolean;
  setBrandMode: (value: boolean) => void;
}

export default function InitialScreen({
  prompt,
  setPrompt,
  isSubmitting,
  onSubmit,
  onQuickAction,
  brandMode,
  setBrandMode,
}: InitialScreenProps) {
  const { isOutOfCredits, isCreditLoading } = useOutOfCredits();
  const router = useRouter();
  const showAiTraining = useShowAiTraining();
  const ctaActions = showAiTraining ? aiTrainingCtaActions : aishaCtaActions;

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
    // Shift + Enter = New line (default behavior)
  };

  return (
    <div
      className="flex flex-col items-center sm:justify-center md:justify-start xl:justify-center min-h-[calc(100vh-200px)] px-4 py-8 overflow-y-auto"
      role="main"
      aria-label="Content Assistant Initial Screen"
    >
      {/* Header Section */}
      <header className="text-center mb-8 space-y-3 max-w-2xl">
        <h1 className="text-xl sm:text-[1.5rem] xl:text-[2rem] font-semibold leading-[100%] tracking-[0%]">
          AI Social Media Assistant
        </h1>
        <p className="text-sm sm:text-[1rem] font-normal leading-[140%] tracking-[0%] text-center text-muted-foreground">
          Your smart content partner — generate, schedule, and optimize posts effortlessly.
        </p>
      </header>

      {/* No-credits banner */}
      {isOutOfCredits && !isCreditLoading && (
        <div
          className="flex items-center justify-between gap-3 w-full max-w-196.75 mb-4 rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-2.5 text-sm"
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

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-196.75 mb-4 sm:mb-6 chat-gradient-border rounded-3xl"
        aria-label="Content generation form"
      >
        <div className="relative bg-background dark:bg-[#252834] rounded-3xl border-0 shadow-[0rem_0.125rem_0.25rem_0rem_rgba(31,38,62,0.1)] min-h-36.25 p-3.5 flex flex-col justify-between">
          {/* Textarea */}
          <MagicSparkle className="absolute top-4 left-4 h-4 w-4 text-primary" aria-hidden="true" />
          <Textarea
            id="content-prompt"
            name="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isOutOfCredits && !isCreditLoading ? "Add credits to continue..." : "Write your message..."}
            className="resize-none shadow-none border-0 bg-transparent! pr-0 py-0 pl-8 focus-visible:ring-0 focus-visible:ring-offset-0 text-base flex-1 max-h-30 xl:max-h-50 overflow-y-auto"
            aria-label="Enter your content prompt"
            aria-describedby="prompt-description"
            disabled={isInputDisabled}
          />
          <span id="prompt-description" className="sr-only">
            Enter a message to generate content with AI assistance
          </span>

          {/* Bottom Action Buttons */}
          <div className="flex items-center justify-between pt-2">
            {/* Brand Mode Toggle */}
            <button
              type="button"
              onClick={() => setBrandMode(!brandMode)}
              disabled={isInputDisabled}
              role="switch"
              aria-checked={brandMode}
              aria-label={`Brand mode ${brandMode ? "on" : "off"}. Click to toggle.`}
              data-testid="brand-mode-toggle"
              title={
                brandMode
                  ? "Brand mode is ON - responses tailored to your brand"
                  : "Brand mode is OFF - generic responses"
              }
              className={cn(
                "group inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                "disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
                brandMode
                  ? "border-primary/30 bg-primary/10 text-primary hover:bg-primary/15 dark:bg-primary/20"
                  : "border-border bg-transparent text-muted-foreground hover:bg-muted/60",
              )}
            >
              <Sparkles
                className={cn("h-3.5 w-3.5 transition-transform", brandMode ? "text-primary" : "text-muted-foreground")}
                aria-hidden="true"
              />
              <span>Brand Mode</span>
              <span
                className={cn(
                  "relative inline-flex h-4 w-7 items-center rounded-full transition-colors",
                  brandMode ? "bg-primary" : "bg-muted-foreground/40",
                )}
                aria-hidden="true"
              >
                <span
                  className={cn(
                    "inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform",
                    brandMode ? "translate-x-3.5" : "translate-x-0.5",
                  )}
                />
              </span>
            </button>

            {/* Send Button */}
            <div className="send-gradient-border rounded-full">
              <div>
                <Button
                  type="submit"
                  variant={"ghost"}
                  disabled={!prompt.trim() || isInputDisabled}
                  className=""
                  aria-label="Send message"
                >
                  <SendIcon className="h-4 w-4" aria-hidden="true" /> Send
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* CTA Cards Section */}
      <div
        className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 xl:grid-cols-3 gap-3 w-full max-w-196.75"
        role="navigation"
        aria-label="Quick actions"
      >
        {ctaActions
          .filter((cta) => cta.id !== "use-template")
          .map((cta) => {
            const IconComponent = cta.button.Icon;
            return (
              <div
                key={cta.id}
                className={`flex flex-col gap-2 xl:gap-3 p-3 xl:p-4 rounded-xl xl:rounded-[1.25rem] bg-background dark:bg-[#1a1c25] shadow-sm flex-1 transition-all ${
                  isInputDisabled
                    ? "opacity-50 cursor-not-allowed"
                    : "cursor-pointer hover:bg-background/50 dark:hover:bg-[#1a1c25]/50 hover:shadow-md"
                }`}
                onClick={() => {
                  if (isInputDisabled) return;
                  if (cta.type === "navigate" && cta.href) {
                    router.push(cta.href);
                    return;
                  }
                  onQuickAction(cta.prompt);
                }}
                onKeyDown={(e) => {
                  if (isInputDisabled) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (cta.type === "navigate" && cta.href) {
                      router.push(cta.href);
                      return;
                    }
                    onQuickAction(cta.prompt);
                  }
                }}
                role="button"
                tabIndex={isInputDisabled ? -1 : 0}
                aria-label={`Quick action: ${cta.button.label} - ${cta.description}`}
                aria-disabled={isInputDisabled}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <div className="h-3 w-3 sm:h-4 sm:w-4">
                      <IconComponent />
                    </div>
                    <p className="text-sm sm:text-base font-medium">{cta.button.label}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" aria-hidden="true" />
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm font-normal leading-[140%] tracking-[0%] text-foreground/80">
                  {cta.description}
                </p>
              </div>
            );
          })}
      </div>
    </div>
  );
}
