"use client";

import React, { useEffect, useRef, useState } from "react";
import { Layer, Line, Rect, Stage } from "react-konva";
import Konva from "konva";

// Import new renderers
import { TextRenderer } from "../canvas/renderers/text-renderer";
import { ShapeRenderer } from "../canvas/renderers/shape-renderer";
import { DrawingRenderer } from "../canvas/renderers/drawing-renderer";
import { ImageRenderer } from "../canvas/renderers/image-renderer";
import type {
  ImageElement,
  DrawingElement,
  ShapeElement,
  TextElement,
} from "../core/types";

interface KonvaCanvasProps {
  canvasWidth: number;
  canvasHeight: number;
  backgroundColor: string;
  zoom: number;
  imageElements: ImageElement[];
  textElements: TextElement[];
  shapeElements: ShapeElement[];
  drawingElements: DrawingElement[];
  selectedImageId: string | null;
  selectedTextId: string | null;
  selectedShapeId: string | null;
  selectedDrawingId: string | null;
  isDrawingMode: boolean;
  onImageUpdate: (id: string, updates: Partial<ImageElement>) => void;
  onTextUpdate: (id: string, updates: Partial<TextElement>) => void;
  onShapeUpdate: (id: string, updates: Partial<ShapeElement>) => void;
  onDrawingCreate: (drawing: DrawingElement) => void;
  onDrawingUpdate: (id: string, updates: Partial<DrawingElement>) => void;
  onImageSelect: (id: string | null) => void;
  onDrawingSelect: (id: string | null) => void;
  onTextSelect: (id: string | null) => void;
  onShapeSelect: (id: string | null) => void;
  onStageRef: (ref: Konva.Stage | null) => void;
  onDeselectAll?: () => void;
}

export function KonvaCanvas({
  canvasWidth,
  canvasHeight,
  backgroundColor,
  zoom,
  imageElements,
  textElements,
  shapeElements,
  drawingElements,
  selectedImageId,
  selectedTextId,
  selectedShapeId,
  selectedDrawingId,
  isDrawingMode,
  onImageUpdate,
  onTextUpdate,
  onShapeUpdate,
  onDrawingCreate,
  onDrawingUpdate,
  onImageSelect,
  onDrawingSelect,
  onTextSelect,
  onShapeSelect,
  onStageRef,
  onDeselectAll,
}: KonvaCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentLine, setCurrentLine] = useState<number[]>([]);

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // Deselect if clicking anywhere that's NOT the canvas (i.e., in the gray wrapper area)
    // The Konva Stage renders as a <canvas> element, so clicking on divs = clicking outside stage
    if (target.tagName !== "CANVAS" && onDeselectAll) {
      onDeselectAll();
    }
  };

  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    // Deselect if clicking on stage or background rect
    const clickedOnEmpty =
      e.target === e.target.getStage() ||
      e.target.attrs.id === "background-rect";

    if (clickedOnEmpty) {
      onImageSelect(null);
      onTextSelect(null);
      onShapeSelect(null);
      onDrawingSelect(null);
    }
  };

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isDrawingMode) return;

    const stage = e.target.getStage();
    const point = stage?.getPointerPosition();

    if (point) {
      setIsDrawing(true);
      setCurrentLine([point.x, point.y]);
    }
  };

  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isDrawing || !isDrawingMode) return;

    const stage = e.target.getStage();
    const point = stage?.getPointerPosition();

    if (point) {
      setCurrentLine((prevLine) => [...prevLine, point.x, point.y]);
    }
  };

  const handleMouseUp = () => {
    if (!isDrawing || !isDrawingMode) return;

    // Create the drawing element
    if (currentLine.length > 0) {
      const newDrawing: DrawingElement = {
        id: `drawing-${Date.now()}`,
        points: currentLine,
        stroke: "#000000",
        strokeWidth: 5,
        opacity: 1,
        visible: true,
        zIndex: Date.now(),
        name: `Drawing ${drawingElements.length + 1}`,
      };

      onDrawingCreate(newDrawing);
    }

    setIsDrawing(false);
    setCurrentLine([]);
  };

  useEffect(() => {
    // Set stage ref after mount and whenever canvas dimensions change
    if (stageRef.current) {
      onStageRef(stageRef.current);
    }
  }, [canvasWidth, canvasHeight, onStageRef]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-auto"
      onClick={handleContainerClick}
    >
      <div className="flex items-center justify-center min-w-full min-h-full">
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "center center",
            transition: "transform 0.2s ease-out",
          }}
        >
          <Stage
            ref={stageRef}
            width={canvasWidth}
            height={canvasHeight}
            className={`shadow-lg rounded-lg max-h-[calc(100vh-10rem)] flex justify-center items-center`}
            onClick={handleStageClick}
            onTap={handleStageClick}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
          >
            <Layer>
              {/* Background Rectangle */}
              <Rect
                id="background-rect"
                x={0}
                y={0}
                width={canvasWidth}
                height={canvasHeight}
                fill={backgroundColor}
              />
              {/* Render elements in order of zIndex using new modular renderers */}
              {(() => {
                // Create unified array of all renderable elements with their zIndex
                const renderItems: Array<{
                  zIndex: number;
                  element: React.ReactElement;
                }> = [];

                // Add image elements (using ImageRenderer)
                imageElements.forEach((imageElement) => {
                  renderItems.push({
                    zIndex: imageElement.zIndex,
                    element: (
                      <ImageRenderer
                        key={imageElement.id}
                        imageElements={[imageElement]}
                        selectedImageId={
                          imageElement.id === selectedImageId
                            ? imageElement.id
                            : null
                        }
                        canvasWidth={canvasWidth}
                        canvasHeight={canvasHeight}
                        isDrawingMode={isDrawingMode}
                        onImageSelect={onImageSelect}
                        onImageUpdate={onImageUpdate}
                      />
                    ),
                  });
                });

                // Add text elements (using TextRenderer)
                textElements.forEach((textElement) => {
                  renderItems.push({
                    zIndex: textElement.zIndex,
                    element: (
                      <TextRenderer
                        key={textElement.id}
                        textElements={[textElement]}
                        selectedTextId={
                          textElement.id === selectedTextId
                            ? textElement.id
                            : null
                        }
                        isDrawingMode={isDrawingMode}
                        onTextSelect={onTextSelect}
                        onTextUpdate={onTextUpdate}
                      />
                    ),
                  });
                });

                // Add shape elements (using ShapeRenderer)
                shapeElements.forEach((shapeElement) => {
                  renderItems.push({
                    zIndex: shapeElement.zIndex,
                    element: (
                      <ShapeRenderer
                        key={shapeElement.id}
                        shapeElements={[shapeElement]}
                        selectedShapeId={
                          shapeElement.id === selectedShapeId
                            ? shapeElement.id
                            : null
                        }
                        isDrawingMode={isDrawingMode}
                        onSelectShape={onShapeSelect}
                        onUpdateShape={onShapeUpdate}
                      />
                    ),
                  });
                });

                // Add drawing elements (using DrawingRenderer)
                drawingElements?.forEach((drawingElement) => {
                  renderItems.push({
                    zIndex: drawingElement.zIndex,
                    element: (
                      <DrawingRenderer
                        key={drawingElement.id}
                        drawingElements={[drawingElement]}
                        selectedDrawingId={
                          drawingElement.id === selectedDrawingId
                            ? drawingElement.id
                            : null
                        }
                        isDrawingMode={isDrawingMode}
                        onDrawingSelect={onDrawingSelect}
                        onDrawingUpdate={onDrawingUpdate}
                      />
                    ),
                  });
                });

                // Sort by zIndex ascending and render
                return renderItems
                  .sort((a, b) => a.zIndex - b.zIndex)
                  .map((item) => item.element);
              })()}

              {/* Current line being drawn */}
              {isDrawing && currentLine.length > 0 && (
                <Line
                  points={currentLine}
                  stroke="#000000"
                  strokeWidth={5}
                  opacity={1}
                  tension={0.5}
                  lineCap="round"
                  lineJoin="round"
                />
              )}
            </Layer>
          </Stage>
        </div>
      </div>
    </div>
  );
}
