import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface PageSelectionInfo {
  key: string;
  name: string;
  platform: string;
  totalPosts: number;
  selectedCount: number;
  hasSelection: boolean;
}

interface SourcePillProps {
  page: Pick<PageSelectionInfo, "key" | "name" | "selectedCount" | "totalPosts" | "hasSelection">;
  onClick: () => void;
  className?: string;
}

export function SourcePill({ page, onClick, className }: SourcePillProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={onClick}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer",
            page.hasSelection
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              : "bg-muted text-muted-foreground",
            className,
          )}
          data-testid={`dot-page-${page.key}`}
        >
          <span
            className={cn(
              "w-2 h-2 rounded-full shrink-0",
              page.hasSelection ? "bg-emerald-500" : "bg-muted-foreground/40",
            )}
          />
          <span className="truncate max-w-[80px]">{page.name}</span>
          <span className="text-[10px] opacity-70">
            {page.selectedCount}/{page.totalPosts}
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="text-xs">
        {page.hasSelection
          ? `${page.selectedCount}/${page.totalPosts} posts selected`
          : "Select at least 1 post from this source"}
      </TooltipContent>
    </Tooltip>
  );
}
