"use client";

import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";

interface DrawingToolButtonProps {
  isDrawingMode?: boolean;
  onToggleDrawingMode?: () => void;
}

export function DrawingToolButton({
  isDrawingMode = false,
  onToggleDrawingMode
}: DrawingToolButtonProps) {
  return (
    <Button
      variant={isDrawingMode ? "default" : "ghost"}
      size="icon"
      className="w-14 h-14 flex flex-col gap-1"
      onClick={onToggleDrawingMode}
    >
      <Pencil className="h-5 w-5" />
      <span className="text-xs">Draw</span>
    </Button>
  );
}
