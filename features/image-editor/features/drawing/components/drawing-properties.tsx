"use client";

import { Separator } from "@/components/ui/separator";
import { useDrawingFeature } from "@/features/image-editor/features/drawing/hooks/use-drawing-feature";

export function DrawingProperties() {
  const {
    selectedDrawing,
    updateDrawing,
  } = useDrawingFeature();

  if (!selectedDrawing) return null;

  return (
    <>
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Selected Element
        </label>
        <p className="text-sm">Drawing</p>
      </div>

      <Separator />

      {/* Stroke Color */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Stroke Color
        </label>
        <div className="flex gap-2">
          <input
            type="color"
            value={selectedDrawing.stroke || "#000000"}
            onChange={(e) =>
              updateDrawing(selectedDrawing.id, { stroke: e.target.value })
            }
            className="w-12 h-10 border rounded-md cursor-pointer"
          />
          <input
            type="text"
            value={selectedDrawing.stroke || "#000000"}
            onChange={(e) =>
              updateDrawing(selectedDrawing.id, { stroke: e.target.value })
            }
            className="flex-1 px-2 py-1.5 text-sm border rounded-md bg-background"
          />
        </div>
      </div>

      {/* Stroke Width */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Stroke Width
        </label>
        <input
          type="range"
          min={1}
          max={50}
          value={selectedDrawing.strokeWidth || 5}
          onChange={(e) =>
            updateDrawing(selectedDrawing.id, {
              strokeWidth: Number(e.target.value),
            })
          }
          className="w-full"
        />
        <div className="text-xs text-muted-foreground">
          {selectedDrawing.strokeWidth || 5}px
        </div>
      </div>

      {/* Opacity */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Opacity
        </label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.1}
          value={selectedDrawing.opacity || 1}
          onChange={(e) =>
            updateDrawing(selectedDrawing.id, {
              opacity: Number(e.target.value),
            })
          }
          className="w-full"
        />
        <div className="text-xs text-muted-foreground">
          {Math.round((selectedDrawing.opacity || 1) * 100)}%
        </div>
      </div>
    </>
  );
}
