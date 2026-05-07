"use client";

export function TypingIndicator() {
  return (
    <div className="flex items-start gap-2">
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-none bg-muted px-4 py-3">
        <span className="typing-dot typing-dot-delay-0 h-1.5 w-1.5 rounded-full bg-muted-foreground" />
        <span className="typing-dot typing-dot-delay-1 h-1.5 w-1.5 rounded-full bg-muted-foreground" />
        <span className="typing-dot typing-dot-delay-2 h-1.5 w-1.5 rounded-full bg-muted-foreground" />
        <span className="ml-1 text-xs text-muted-foreground">typing...</span>
      </div>
    </div>
  );
}
