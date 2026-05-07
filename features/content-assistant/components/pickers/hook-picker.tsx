"use client";

import { Check, MessageSquareQuote, Pencil } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { HookPickerData } from "@/types/reel-wizard";
import { PickerHeader } from "./picker-header";

interface HookPickerProps {
  data: HookPickerData;
  isStale?: boolean;
  preselectedHook?: string | null;
  onSelect: (hookText: string) => void;
  onSkip: () => void;
}

export function HookPicker({ data, isStale, preselectedHook, onSelect, onSkip }: HookPickerProps) {
  const hooks = data?.hooks ?? [];
  // Preselect: if the replayed text matches a known hook pill, mark it; otherwise treat as custom.
  const matchedPill = preselectedHook && hooks.includes(preselectedHook) ? preselectedHook : null;
  const initialCustom = preselectedHook ?? "";
  const [selected, setSelected] = useState<string | null>(matchedPill);
  const [custom, setCustom] = useState(initialCustom);
  if (hooks.length === 0) return null;

  const finalText = custom.trim() || selected || "";
  const useDisabled = isStale || !finalText;
  const isCustom = custom.trim().length > 0 && custom.trim() !== selected;

  function pickPill(hook: string) {
    setSelected(hook);
    setCustom(hook);
  }

  return (
    <div
      data-testid="picker-hook"
      className={cn(
        "rounded-xl border border-border bg-card/40 p-3 flex flex-col gap-3 w-full max-w-[560px]",
        isStale && "opacity-60 pointer-events-none grayscale",
      )}
    >
      <PickerHeader
        icon={<MessageSquareQuote className="h-3.5 w-3.5 text-cyan-500" />}
        title="Hook ideas"
        meta={`${hooks.length} ${hooks.length === 1 ? "hook" : "hooks"}`}
        isStale={isStale}
      />
      <div className="flex flex-col gap-1.5">
        {hooks.map((hook, idx) => {
          const isSel = selected === hook && !isCustom;
          return (
            <button
              key={`${idx}-${hook}`}
              type="button"
              data-testid={`picker-hook-${idx}`}
              onClick={() => pickPill(hook)}
              title={hook}
              className={cn(
                "flex items-center gap-2 rounded-lg border-2 px-3 py-2 text-left text-[13px] leading-snug transition-all cursor-pointer",
                isSel
                  ? "border-primary bg-primary/5 ring-1 ring-primary/30 text-foreground"
                  : "border-transparent bg-muted/40 text-foreground/85 hover:bg-muted/70",
              )}
            >
              <span
                className={cn(
                  "h-4 w-4 shrink-0 rounded-full border flex items-center justify-center",
                  isSel ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/40",
                )}
              >
                {isSel && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
              </span>
              <span className="flex-1">&quot;{hook}&quot;</span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="picker-hook-custom"
          className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
        >
          <Pencil className="h-3 w-3" />
          Or write your own
        </label>
        <Textarea
          id="picker-hook-custom"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="e.g. you won't believe what's inside..."
          rows={2}
          disabled={isStale}
          className="resize-none text-sm"
          data-testid="picker-hook-custom"
        />
      </div>
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/40">
        <span className="text-[11px] text-muted-foreground truncate min-w-0 flex-1">
          {finalText ? (
            <>
              <Check className="inline h-3 w-3 text-primary mr-1" />
              <span className="text-foreground/80 font-medium truncate">
                {isCustom ? "Custom: " : ""}&quot;{finalText}&quot;
              </span>
            </>
          ) : (
            <span className="opacity-60">Pick one or type your own</span>
          )}
        </span>
        <div className="flex gap-1.5 shrink-0">
          <Button size="sm" variant="ghost" onClick={onSkip} disabled={isStale} className="cursor-pointer h-7 px-2">
            Skip
          </Button>
          <Button
            size="sm"
            onClick={() => finalText && onSelect(finalText)}
            disabled={useDisabled}
            data-testid="picker-hook-use"
            className="cursor-pointer h-7"
          >
            Use
          </Button>
        </div>
      </div>
    </div>
  );
}
