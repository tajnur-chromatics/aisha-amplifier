"use client";

import { Separator } from "@/components/ui/separator";
import { useShapeFeature } from "@/features/image-editor/features/shapes/hooks/use-shape-feature";

export function ShapeProperties() {
  const { selectedShape, updateShape } = useShapeFeature();

  if (!selectedShape) return null;

  return (
    <>
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Selected Element
        </label>
        <p className="text-sm">Shape</p>
      </div>

      <Separator />

      {/* Fill Color */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Fill Color
        </label>
        <div className="flex gap-2">
          <input
            type="color"
            value={selectedShape.fill}
            onChange={(e) =>
              updateShape(selectedShape.id, { fill: e.target.value })
            }
            className="w-12 h-10 border rounded-md cursor-pointer"
          />
          <input
            type="text"
            value={selectedShape.fill}
            onChange={(e) =>
              updateShape(selectedShape.id, { fill: e.target.value })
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
          min={0}
          max={20}
          value={selectedShape.strokeWidth || 0}
          onChange={(e) =>
            updateShape(selectedShape.id, {
              strokeWidth: Number(e.target.value),
            })
          }
          className="w-full"
        />
        <div className="text-xs text-muted-foreground">
          {selectedShape.strokeWidth || 0}px
        </div>
      </div>

      {/* Stroke Color */}
      {(selectedShape.strokeWidth || 0) > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">
            Stroke Color
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={selectedShape.stroke || "#000000"}
              onChange={(e) =>
                updateShape(selectedShape.id, { stroke: e.target.value })
              }
              className="w-12 h-10 border rounded-md cursor-pointer"
            />
            <input
              type="text"
              value={selectedShape.stroke || "#000000"}
              onChange={(e) =>
                updateShape(selectedShape.id, { stroke: e.target.value })
              }
              className="flex-1 px-2 py-1.5 text-sm border rounded-md bg-background"
            />
          </div>
        </div>
      )}
    </>
  );
}
