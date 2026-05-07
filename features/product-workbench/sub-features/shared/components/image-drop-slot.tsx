"use client";

import { ImageIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SlotAsset } from "../types/workbench-slot.types";

interface ImageDropSlotProps {
  asset: SlotAsset | null;
  variant?: "main" | "extra";
  label?: string;
  hint?: string;
  onClear: () => void;
  onTap: () => void;
  testId: string;
}

export function ImageDropSlot({
  asset,
  variant = "main",
  label = "Your product",
  hint = "Tap to pick an image",
  onClear,
  onTap,
  testId,
}: ImageDropSlotProps) {
  const isMain = variant === "main";

  return (
    <div
      data-testid={testId}
      className={cn(
        "group relative overflow-hidden rounded-2xl border-2 transition-all duration-200",
        isMain ? "aspect-[4/5]" : "aspect-square",
        asset
          ? "border-border bg-card"
          : "border-dashed border-border bg-muted dark:bg-white/10 hover:border-primary/60 hover:bg-muted/40 cursor-pointer",
      )}
      role={!asset ? "button" : undefined}
      tabIndex={!asset ? 0 : undefined}
      aria-label={!asset ? `${label}. ${hint}` : undefined}
      onClick={!asset ? onTap : undefined}
      onKeyDown={
        !asset
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onTap();
              }
            }
          : undefined
      }
    >
      {asset ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset.url}
            alt=""
            className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60 pointer-events-none"
          />
          <div className="absolute inset-0 bg-card/20" />
          <div className="relative z-10 w-full h-full flex items-center justify-center p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset.url} alt="" className="max-w-full max-h-full object-contain" />
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            aria-label={`Clear ${label}`}
            data-testid={`${testId}-clear`}
            className="absolute top-2 right-2 z-20 rounded-full bg-black/50 backdrop-blur-md border border-white/20 p-1 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-destructive hover:border-destructive transition-all"
          >
            <X className="h-3 w-3 text-white" />
          </button>
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          {isMain ? (
            <>
              <div className="w-14 h-14 rounded-2xl border bg-background shadow-sm flex items-center justify-center">
                <ImageIcon className="h-7 w-7 text-muted-foreground/50" />
              </div>
              <div className="text-center px-6">
                <p className="text-sm font-semibold text-foreground/70">{label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>
                <p className="text-[9px] tracking-widest font-medium text-muted-foreground/40 mt-2 uppercase">
                  PNG · JPG · WEBP
                </p>
              </div>
            </>
          ) : (
            <ImageIcon className="h-4 w-4 text-muted-foreground/30" />
          )}
        </div>
      )}
    </div>
  );
}
