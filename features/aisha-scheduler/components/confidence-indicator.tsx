import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConfidenceIndicatorProps {
  confidence: number;
}

export function ConfidenceIndicator({ confidence }: ConfidenceIndicatorProps) {
  const totalBars = 5;
  const filledBars = Math.round((confidence / 100) * totalBars);

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2 border border-green-500/30 bg-green-500/10 px-2 py-1 rounded-md">
        <div className="flex gap-[3px]">
          {Array.from({ length: totalBars }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "w-[6px] h-4 rounded-sm",
                i < filledBars ? "bg-green-500 dark:bg-green-400" : "bg-gray-200 dark:bg-white/15",
              )}
            />
          ))}
        </div>
        <span className="text-sm font-semibold text-green-600 dark:text-green-400">
          {Number.isNaN(confidence) ? "N/A" : `${confidence}%`}
        </span>
      </div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        AI Confidence
        <Info className="w-3 h-3" />
      </div>
    </div>
  );
}
