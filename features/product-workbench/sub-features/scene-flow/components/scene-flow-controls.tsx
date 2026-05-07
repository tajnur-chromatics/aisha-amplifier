"use client";

import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";

interface SceneFlowControlsProps {
  direction: string;
  setDirection: (value: string) => void;
  duration: number;
  setDuration: (value: number) => void;
  suggestedDuration: number;
  filledCount: number;
}

export function SceneFlowControls({
  direction,
  setDirection,
  duration,
  setDuration,
  suggestedDuration,
  filledCount,
}: SceneFlowControlsProps) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Duration slider */}
      <div className="flex-shrink-0 px-5 py-4 border-b space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold tracking-widest uppercase text-foreground/80">Duration</p>
          <span className="text-sm font-bold text-foreground">{duration}s</span>
        </div>
        <Slider
          min={6}
          max={15}
          step={1}
          value={[duration]}
          onValueChange={([v]) => setDuration(v)}
          data-testid="scene-flow-duration-slider"
          className="w-full"
        />
        <div className="flex justify-between text-[10px] font-medium text-muted-foreground/50">
          <span>6s min</span>
          <span>15s max</span>
        </div>
        {filledCount > 0 ? (
          <p className="text-[10px] text-muted-foreground/50">
            Suggested: {suggestedDuration}s ({filledCount} keyframe{filledCount > 1 ? "s" : ""} x 3s)
          </p>
        ) : (
          <p className="text-[10px] text-muted-foreground/50">Add keyframes to set duration</p>
        )}
      </div>

      {/* Direction - fills remaining space */}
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
            placeholder="e.g. slow dolly-in on the hero shot, whip-pan to the wide"
            className="h-full resize-none text-sm leading-relaxed"
            data-testid="scene-flow-direction-input"
          />
        </div>
      </div>
    </div>
  );
}
