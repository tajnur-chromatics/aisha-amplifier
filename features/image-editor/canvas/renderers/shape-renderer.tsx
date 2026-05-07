"use client";

import { useRef, useEffect } from "react";
import { Rect, Circle, Star, RegularPolygon, Arrow, Transformer } from "react-konva";

interface ShapeElement {
  id: string;
  type: "rectangle" | "circle" | "star" | "triangle" | "arrow-right" | "arrow-left" | "arrow-down" | "arrow-up" | "diamond" | "pentagon" | "hexagon";
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  rotation?: number;
  visible?: boolean;
  shadowEnabled?: boolean;
  shadowBlur?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  shadowOpacity?: number;
  shadowColor?: string;
}

interface EditableShapeProps {
  shapeElement: ShapeElement;
  isSelected: boolean;
  isDrawingMode: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<ShapeElement>) => void;
}

function EditableShape({
  shapeElement,
  isSelected,
  isDrawingMode,
  onSelect,
  onUpdate,
}: EditableShapeProps) {
  const shapeRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);

  useEffect(() => {
    if (isSelected && transformerRef.current && shapeRef.current) {
      transformerRef.current.nodes([shapeRef.current]);
      transformerRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  const handleClick = (e: any) => {
    e.cancelBubble = true;
    onSelect();
  };

  const handleDragEnd = (e: any) => {
    onUpdate({
      x: e.target.x(),
      y: e.target.y(),
    });
  };

  const handleTransformEnd = () => {
    const node = shapeRef.current;
    if (node) {
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();

      // Reset scale
      node.scaleX(1);
      node.scaleY(1);

      onUpdate({
        x: node.x(),
        y: node.y(),
        width: Math.max(10, node.width() * scaleX),
        height: Math.max(10, node.height() * scaleY),
        rotation: node.rotation(),
      });
    }
  };

  // Don't render if not visible
  if (!shapeElement.visible) {
    return null;
  }

  const commonProps = {
    ref: shapeRef,
    x: shapeElement.x,
    y: shapeElement.y,
    fill: shapeElement.fill,
    stroke: shapeElement.stroke,
    strokeWidth: shapeElement.strokeWidth || 0,
    rotation: shapeElement.rotation || 0,
    draggable: !isDrawingMode,
    onClick: handleClick,
    onTap: handleClick,
    onDragEnd: handleDragEnd,
    onTransformEnd: handleTransformEnd,
    shadowEnabled: shapeElement.shadowEnabled,
    shadowBlur: shapeElement.shadowBlur,
    shadowOffsetX: shapeElement.shadowOffsetX,
    shadowOffsetY: shapeElement.shadowOffsetY,
    shadowOpacity: shapeElement.shadowOpacity,
    shadowColor: shapeElement.shadowColor,
  };

  // Render the appropriate shape based on type
  let shapeComponent: React.ReactElement;

  switch (shapeElement.type) {
    case "rectangle":
      shapeComponent = (
        <Rect
          {...commonProps}
          width={shapeElement.width}
          height={shapeElement.height}
        />
      );
      break;

    case "circle":
      shapeComponent = (
        <Circle
          {...commonProps}
          radius={Math.min(shapeElement.width, shapeElement.height) / 2}
        />
      );
      break;

    case "star":
      shapeComponent = (
        <Star
          {...commonProps}
          numPoints={5}
          innerRadius={Math.min(shapeElement.width, shapeElement.height) / 4}
          outerRadius={Math.min(shapeElement.width, shapeElement.height) / 2}
        />
      );
      break;

    case "triangle":
      shapeComponent = (
        <RegularPolygon
          {...commonProps}
          sides={3}
          radius={Math.min(shapeElement.width, shapeElement.height) / 2}
        />
      );
      break;

    case "arrow-right":
      shapeComponent = (
        <Arrow
          {...commonProps}
          points={[
            0,
            shapeElement.height / 2,
            shapeElement.width,
            shapeElement.height / 2,
          ]}
          pointerLength={20}
          pointerWidth={20}
        />
      );
      break;

    case "arrow-left":
      shapeComponent = (
        <Arrow
          {...commonProps}
          points={[
            shapeElement.width,
            shapeElement.height / 2,
            0,
            shapeElement.height / 2,
          ]}
          pointerLength={20}
          pointerWidth={20}
        />
      );
      break;

    case "arrow-down":
      shapeComponent = (
        <Arrow
          {...commonProps}
          points={[
            shapeElement.width / 2,
            0,
            shapeElement.width / 2,
            shapeElement.height,
          ]}
          pointerLength={20}
          pointerWidth={20}
        />
      );
      break;

    case "arrow-up":
      shapeComponent = (
        <Arrow
          {...commonProps}
          points={[
            shapeElement.width / 2,
            shapeElement.height,
            shapeElement.width / 2,
            0,
          ]}
          pointerLength={20}
          pointerWidth={20}
        />
      );
      break;

    case "diamond":
      shapeComponent = (
        <RegularPolygon
          {...commonProps}
          sides={4}
          radius={Math.min(shapeElement.width, shapeElement.height) / 2}
        />
      );
      break;

    case "pentagon":
      shapeComponent = (
        <RegularPolygon
          {...commonProps}
          sides={5}
          radius={Math.min(shapeElement.width, shapeElement.height) / 2}
        />
      );
      break;

    case "hexagon":
      shapeComponent = (
        <RegularPolygon
          {...commonProps}
          sides={6}
          radius={Math.min(shapeElement.width, shapeElement.height) / 2}
        />
      );
      break;

    default:
      shapeComponent = (
        <Rect
          {...commonProps}
          width={shapeElement.width}
          height={shapeElement.height}
        />
      );
  }

  return (
    <>
      {shapeComponent}
      {isSelected && (
        <Transformer
          ref={transformerRef}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 10 || newBox.height < 10) {
              return oldBox;
            }
            return newBox;
          }}
        />
      )}
    </>
  );
}

interface ShapeRendererProps {
  shapeElements: ShapeElement[];
  selectedShapeId: string | null;
  isDrawingMode: boolean;
  onSelectShape: (id: string) => void;
  onUpdateShape: (id: string, updates: Partial<ShapeElement>) => void;
}

export function ShapeRenderer({
  shapeElements,
  selectedShapeId,
  isDrawingMode,
  onSelectShape,
  onUpdateShape,
}: ShapeRendererProps) {
  return (
    <>
      {shapeElements.map((shape) => (
        <EditableShape
          key={shape.id}
          shapeElement={shape}
          isSelected={selectedShapeId === shape.id}
          isDrawingMode={isDrawingMode}
          onSelect={() => onSelectShape(shape.id)}
          onUpdate={(updates) => onUpdateShape(shape.id, updates)}
        />
      ))}
    </>
  );
}
