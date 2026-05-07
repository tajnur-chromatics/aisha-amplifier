"use client";

import { ArrowLeft, ArrowRight, ImageIcon, Lock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SlotAsset } from "../../shared/types/workbench-slot.types";

interface SceneFlowKeyframeSlotProps {
  index: number;
  asset: SlotAsset | null;
  isLocked: boolean;
  isFirstFilled: boolean;
  isLastFilled: boolean;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  onClear: () => void;
  onTap: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
}

export function SceneFlowKeyframeSlot({
  index,
  asset,
  isLocked,
  isFirstFilled,
  isLastFilled,
  canMoveLeft,
  canMoveRight,
  onClear,
  onTap,
  onMoveLeft,
  onMoveRight,
}: SceneFlowKeyframeSlotProps) {
  return (
    <div
      data-testid={`keyframe-slot-${index}`}
      className={cn(
        "group relative overflow-hidden rounded-2xl border-2 transition-all duration-200 aspect-square md:aspect-[4/3]",
        asset
          ? "border-border bg-card"
          : isLocked
            ? "border-dashed border-border/60 bg-muted/20 cursor-not-allowed"
            : "border-dashed border-border bg-muted/30 hover:border-primary/60 hover:bg-muted/40 cursor-pointer",
      )}
      role={!asset && !isLocked ? "button" : undefined}
      tabIndex={!asset && !isLocked ? 0 : undefined}
      onClick={!asset && !isLocked ? onTap : undefined}
      onKeyDown={
        !asset && !isLocked
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onTap();
              }
            }
          : undefined
      }
    >
      <div className="absolute top-2 left-2 z-20 rounded-full px-2 py-0.5 text-[9px] font-bold tracking-widest uppercase bg-muted text-muted-foreground border border-border">
        @image{index + 1}
      </div>

      {(isFirstFilled || isLastFilled) && asset && (
        <div className="absolute top-2 right-2 z-20 rounded-full px-2 py-0.5 text-[9px] font-bold tracking-widest uppercase bg-zinc-700 text-white border border-zinc-600">
          {isFirstFilled ? "START" : "END"}
        </div>
      )}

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
            data-testid={`keyframe-slot-${index}-clear`}
            aria-label={`Clear keyframe ${index + 1}`}
            className="absolute bottom-2 left-2 z-30 rounded-full bg-black/50 backdrop-blur-md border border-white/20 p-1 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-destructive hover:border-destructive transition-all"
          >
            <X className="h-3 w-3 text-white" />
          </button>

          <div className="absolute bottom-2 right-2 z-20 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
            <button
              type="button"
              disabled={!canMoveLeft}
              onClick={(e) => {
                e.stopPropagation();
                onMoveLeft();
              }}
              aria-label="Move keyframe left"
              data-testid={`keyframe-slot-${index}-move-left`}
              className="rounded-full bg-black/50 backdrop-blur-md border border-white/20 p-1 hover:bg-black/70 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ArrowLeft className="h-3 w-3 text-white" />
            </button>
            <button
              type="button"
              disabled={!canMoveRight}
              onClick={(e) => {
                e.stopPropagation();
                onMoveRight();
              }}
              aria-label="Move keyframe right"
              data-testid={`keyframe-slot-${index}-move-right`}
              className="rounded-full bg-black/50 backdrop-blur-md border border-white/20 p-1 hover:bg-black/70 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ArrowRight className="h-3 w-3 text-white" />
            </button>
          </div>
        </>
      ) : (
        <div className="absolute bg-muted dark:bg-white/10 inset-0 flex flex-col items-center justify-center gap-3">
          {!isLocked ? (
            <>
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl border bg-background shadow-sm flex items-center justify-center">
                <ImageIcon className="h-7 w-7 md:h-8 md:w-8 text-muted-foreground/50" />
              </div>
              <div className="text-center px-4">
                <p className="text-xs md:text-sm font-semibold text-foreground/70">@image{index + 1}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5">Tap to pick an image</p>
                <p className="text-[9px] tracking-widest font-medium text-muted-foreground/40 mt-2 uppercase">
                  PNG · JPG · WEBP
                </p>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Lock className="h-5 w-5 md:h-6 md:w-6 text-muted-foreground/50" />
              <p className="text-[10px] md:text-xs font-semibold text-muted-foreground/50 text-center px-3 leading-relaxed">
                {index > 0 ? `Add @image${index} first` : "Slot unavailable"}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
