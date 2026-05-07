import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TrainingStatusBadgeProps {
  isTrained?: boolean;
}

export function TrainingStatusBadge({ isTrained }: TrainingStatusBadgeProps) {
  return (
    <div className="absolute top-2 -left-7 z-10 -rotate-45" data-testid="trainable-badge">
      <Badge
        className={cn(
          "px-6 py-0.5 text-white rounded-none text-[10px] shadow-md",
          isTrained ? "bg-primary hover:bg-primary/90" : "bg-amber-500 hover:bg-amber-500/90",
        )}
      >
        {isTrained ? "Trained" : "Queued"}
      </Badge>
    </div>
  );
}
