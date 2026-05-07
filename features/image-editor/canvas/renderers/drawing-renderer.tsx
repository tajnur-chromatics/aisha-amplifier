"use client";

import { Group, Line, Rect } from "react-konva";

interface DrawingElement {
  id: string;
  points: number[];
  stroke: string;
  strokeWidth: number;
  opacity: number;
  visible?: boolean;
  zIndex: number;
}

interface DrawingRendererProps {
  drawingElements: DrawingElement[];
  selectedDrawingId: string | null;
  isDrawingMode: boolean;
  onDrawingSelect: (id: string) => void;
  onDrawingUpdate: (id: string, updates: Partial<DrawingElement>) => void;
}

export function DrawingRenderer({
  drawingElements,
  selectedDrawingId,
  isDrawingMode,
  onDrawingSelect,
  onDrawingUpdate,
}: DrawingRendererProps) {
  return (
    <>
      {drawingElements.map((drawingElement) => {
        if (!drawingElement.visible) return null;

        const isSelected = drawingElement.id === selectedDrawingId;

        // Calculate bounding box for selection indicator
        let minX = Infinity,
          minY = Infinity,
          maxX = -Infinity,
          maxY = -Infinity;
        for (let i = 0; i < drawingElement.points.length; i += 2) {
          const x = drawingElement.points[i];
          const y = drawingElement.points[i + 1];
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }

        const padding = 10;
        const boxX = minX - padding;
        const boxY = minY - padding;
        const boxWidth = maxX - minX + padding * 2;
        const boxHeight = maxY - minY + padding * 2;

        return (
          <Group
            key={drawingElement.id}
            draggable={isSelected && !isDrawingMode}
            onDragEnd={(e) => {
              const group = e.target;
              const offsetX = group.x();
              const offsetY = group.y();

              // Update all points by the drag offset
              const newPoints = drawingElement.points.map((point, index) => {
                return index % 2 === 0 ? point + offsetX : point + offsetY;
              });

              // Reset group position and update points
              group.x(0);
              group.y(0);

              onDrawingUpdate(drawingElement.id, {
                points: newPoints,
              });
            }}
          >
            <Line
              points={drawingElement.points}
              stroke={drawingElement.stroke}
              strokeWidth={drawingElement.strokeWidth}
              opacity={drawingElement.opacity}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
              hitStrokeWidth={Math.max(drawingElement.strokeWidth, 10)}
              onClick={(e) => {
                if (!isDrawingMode) {
                  e.cancelBubble = true;
                  onDrawingSelect(drawingElement.id);
                }
              }}
              onTap={(e) => {
                if (!isDrawingMode) {
                  e.cancelBubble = true;
                  onDrawingSelect(drawingElement.id);
                }
              }}
            />
            {isSelected && (
              <Rect
                x={boxX}
                y={boxY}
                width={boxWidth}
                height={boxHeight}
                stroke="#0080ff"
                strokeWidth={2}
                dash={[5, 5]}
                listening={false}
              />
            )}
          </Group>
        );
      })}
    </>
  );
}
