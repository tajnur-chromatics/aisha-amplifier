"use client";

import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";

interface ProductSwapControlsProps {
  direction: string;
  setDirection: (value: string) => void;
  duration: number;
  setDuration: (value: number) => void;
}

export function ProductSwapControls({ direction, setDirection, duration, setDuration }: ProductSwapControlsProps) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Duration slider */}
      <div className="flex-shrink-0 px-5 py-4 border-b space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold tracking-widest uppercase text-foreground/80">Duration</p>
          <span className="text-sm font-bold text-foreground">{duration}s</span>
        </div>
        <Slider
          min={4}
          max={15}
          step={1}
          value={[duration]}
          onValueChange={([v]) => setDuration(v)}
          data-testid="duration-slider"
          className="w-full [&_[data-slot=slider-track]]:bg-muted [&_[data-slot=slider-track]]:dark:bg-white/10 [&_[data-slot=slider-thumb]]:bg-primary [&_[data-slot=slider-thumb]]:border-primary"
        />
        <div className="flex justify-between text-[10px] font-medium text-muted-foreground/50">
          <span>4s min</span>
          <span>15s max</span>
        </div>
      </div>

      {/* Direction — fills remaining space */}
      <div className="flex-1 min-h-0 flex flex-col p-5 gap-2.5">
        <div className="flex items-center justify-between flex-shrink-0">
          <p className="text-xs font-bold tracking-widest uppercase text-foreground/80">Direction</p>
          <span className="text-[10px] font-bold tracking-widest uppercase text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full px-2.5 py-0.5">
            Optional
          </span>
        </div>
        <div className="flex-1 min-h-0">
          <Textarea
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            placeholder="e.g. keep the hand holding the bottle, replace with our can"
            className="h-full resize-none text-sm leading-relaxed bg-muted dark:bg-white/10"
            data-testid="direction-input"
          />
        </div>
        <p className="text-xs text-muted-foreground/50 flex-shrink-0">
          Extra guidance for the AI on how to perform the swap.
        </p>
      </div>
    </div>
  );
}
