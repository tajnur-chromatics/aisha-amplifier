"use client";

import {
  Clapperboard,
  ClipboardList,
  MessageSquareQuote,
  Music,
  ShoppingBag,
  Sparkles,
  UserCircle2,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ConfirmationCardProps {
  recap: string;
  isStale?: boolean;
  onGenerate: (instructionsOrGo: string) => void;
}

export interface RecapLine {
  key: string;
  label: string;
  value: string;
}

const ICON_MAP: Record<string, { icon: ReactNode; color: string }> = {
  product: { icon: <ShoppingBag className="h-3.5 w-3.5" />, color: "text-emerald-500 bg-emerald-500/10" },
  clip: { icon: <Clapperboard className="h-3.5 w-3.5" />, color: "text-amber-500 bg-amber-500/10" },
  avatar: { icon: <UserCircle2 className="h-3.5 w-3.5" />, color: "text-violet-500 bg-violet-500/10" },
  audio: { icon: <Music className="h-3.5 w-3.5" />, color: "text-pink-500 bg-pink-500/10" },
  music: { icon: <Music className="h-3.5 w-3.5" />, color: "text-pink-500 bg-pink-500/10" },
  hook: { icon: <MessageSquareQuote className="h-3.5 w-3.5" />, color: "text-cyan-500 bg-cyan-500/10" },
};

export function parseRecap(recap: string): RecapLine[] {
  return recap
    .split(/\r?\n/)
    .map((raw) => raw.trim())
    .filter((line) => line.length > 0)
    .map((line) => line.replace(/^[•\-*]\s*/, ""))
    .map((line) => {
      const m = line.match(/^([A-Za-z][A-Za-z ]*?)\s*[:\-]\s*(.+)$/);
      if (!m) return null;
      return { key: m[1].trim().toLowerCase(), label: m[1].trim(), value: m[2].trim() };
    })
    .filter((x): x is RecapLine => x != null);
}

export function ConfirmationCard({ recap, isStale, onGenerate }: ConfirmationCardProps) {
  const [instructions, setInstructions] = useState("");
  const lines = parseRecap(recap);
  const fallback = lines.length === 0;

  return (
    <div
      data-testid="picker-confirm"
      className={cn(
        "rounded-xl border-2 border-primary/30 bg-gradient-to-br from-primary/5 via-card/40 to-card/40 p-4 flex flex-col gap-3 w-full max-w-[560px] shadow-sm",
        isStale && "opacity-60 pointer-events-none grayscale",
      )}
    >
      <div className="flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
        <ClipboardList className="h-3.5 w-3.5 text-primary" />
        <span>Reel setup</span>
      </div>
      {fallback ? (
        <div className="whitespace-pre-wrap text-sm text-foreground/90">{recap}</div>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {lines.map((line, i) => {
            const meta = ICON_MAP[line.key] ?? {
              icon: <Sparkles className="h-3.5 w-3.5" />,
              color: "text-muted-foreground bg-muted",
            };
            const skipped = /skip|none|no\s/i.test(line.value);
            return (
              <li key={`${i}-${line.key}`} className="flex items-center gap-2 text-[13px]">
                <span className={cn("h-6 w-6 shrink-0 rounded-md flex items-center justify-center", meta.color)}>
                  {meta.icon}
                </span>
                <span className="text-muted-foreground w-16 shrink-0 capitalize">{line.label}</span>
                <span
                  className={cn(
                    "flex-1 truncate",
                    skipped ? "text-muted-foreground/70 italic" : "text-foreground font-medium",
                  )}
                  title={line.value}
                >
                  {line.value}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <Textarea
        value={instructions}
        onChange={(e) => setInstructions(e.target.value)}
        placeholder="Any special instructions? e.g. make it punchy, 15s max"
        rows={2}
        disabled={isStale}
        className="resize-none text-sm"
        aria-label="Special instructions for the reel"
        data-testid="picker-confirm-instructions"
      />
      <Button
        size="default"
        onClick={() => onGenerate(instructions.trim() || "go")}
        disabled={isStale}
        data-testid="picker-confirm-generate"
        className="cursor-pointer w-full h-10 text-sm font-semibold"
      >
        <Sparkles className="h-4 w-4" />
        Generate Reel
      </Button>
    </div>
  );
}
