import { Image as ImageIcon, Play, Type } from "lucide-react";

export function TypeBadge({ type }: { type: string }) {
  const t = type.toLowerCase();
  let label = "Image";
  let icon = <ImageIcon className="w-3 h-3" />;

  if (t === "status") {
    label = "Text";
    icon = <Type className="w-3 h-3" />;
  } else if (t.includes("video") || t.includes("reels")) {
    label = t.includes("reels") ? "Reel" : "Video";
    icon = <Play className="w-3 h-3 fill-current" />;
  } else if (t.includes("carousel")) {
    label = "Carousel";
    icon = (
      <div className="flex -space-x-0.5">
        <ImageIcon className="w-3 h-3" />
        <ImageIcon className="w-3 h-3 opacity-50" />
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
      {icon}
      {label}
    </span>
  );
}
