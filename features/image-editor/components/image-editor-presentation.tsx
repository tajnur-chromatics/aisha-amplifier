"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Layers } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { RightPane } from "../layout/right-pane";
import { Sidebar } from "../layout/sidebar";
import { Topbar } from "../layout/topbar";
import { KonvaCanvas } from "./konva-canvas";
import { useEditor } from "../core/editor-context";
import Konva from "konva";

// Feature imports
import { DrawingProperties, DrawingToolButton } from "../features/drawing";
import { ImageProperties, ImageToolButton } from "../features/image";
import { LayersPanel } from "../features/layers";
import { ShapeProperties, ShapeToolButton } from "../features/shapes";
import { TextProperties, TextToolButton } from "../features/text";
import type {
  ImageElement,
  TextElement,
  ShapeElement,
  DrawingElement,
  ShapeType,
} from "../core/types";

// Re-export types for components that still import from this file
export type {
  ImageElement,
  TextElement,
  ShapeElement,
  DrawingElement,
  ShapeType,
};

interface ImageEditorPresentationProps {
  imageUrl: string;
}

interface EditorState {
  canvasWidth: number;
  canvasHeight: number;
  backgroundColor: string;
  imageElements: ImageElement[];
  textElements: TextElement[];
  shapeElements: ShapeElement[];
  drawingElements: DrawingElement[];
  imageCounter: number;
  textCounter: number;
  shapeCounter: number;
  drawingCounter: number;
  zoom: number;
  timestamp: number;
}

export function ImageEditorPresentation({
  imageUrl,
}: ImageEditorPresentationProps) {
  const router = useRouter();

  // Get EditorContext state and actions
  const {
    canvas,
    elements,
    selection,
    history: historyState,
    counters,
    actions,
  } = useEditor();

  // Create aliases for context values (for gradual migration)
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const backgroundColor = canvas.backgroundColor;
  const zoom = canvas.zoom;
  const imageElements = elements.images || [];
  const textElements = elements.text;
  const shapeElements = elements.shapes;
  const drawingElements = elements.drawings;
  const selectedImageId = selection.type === "image" ? selection.id : null;
  const selectedTextId = selection.type === "text" ? selection.id : null;
  const selectedShapeId = selection.type === "shape" ? selection.id : null;
  const selectedDrawingId = selection.type === "drawing" ? selection.id : null;

  // UI-only local state (not in context)
  const [showLayersPanel, setShowLayersPanel] = useState(false);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [stageRef, setStageRef] = useState<Konva.Stage | null>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [isInitialZoomSet, setIsInitialZoomSet] = useState(false);

  const handleStageRef = useCallback((ref: Konva.Stage | null) => {
    setStageRef(ref);
  }, []);

  // History actions (using EditorContext)
  const handleUndo = () => actions.undo();
  const handleRedo = () => actions.redo();

  // Zoom actions (using EditorContext)
  const handleZoomIn = () => actions.setZoom(Math.min(zoom + 0.1, 3));
  const handleZoomOut = () => actions.setZoom(Math.max(zoom - 0.1, 0.1));

  // Export Image
  const handleExport = () => {
    if (!stageRef) {
      console.error("Stage ref not available");
      alert("Canvas not ready. Please try again.");
      return;
    }

    try {
      const uri = stageRef.toDataURL({
        pixelRatio: 2,
        mimeType: "image/png",
        quality: 1,
      });

      const link = document.createElement("a");
      link.download = `edited-image-${Date.now()}.png`;
      link.href = uri;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export image. This might be due to CORS restrictions.");
    }
  };

  // Save editor state to localStorage
  const handleSaveToLocalStorage = () => {
    try {
      const editorState: EditorState = {
        canvasWidth,
        canvasHeight,
        backgroundColor,
        imageElements,
        textElements,
        shapeElements,
        drawingElements,
        imageCounter: counters.image,
        textCounter: counters.text,
        shapeCounter: counters.shape,
        drawingCounter: counters.drawing,
        zoom,
        timestamp: Date.now(),
      };

      const storageKey = `image-editor-state-${imageUrl}`;
      localStorage.setItem(storageKey, JSON.stringify(editorState));

      alert("Progress saved successfully!");
    } catch (error) {
      console.error("Failed to save to localStorage:", error);
      alert("Failed to save progress. Please try again.");
    }
  };

  // Load editor state from localStorage
  const loadFromLocalStorage = useCallback(() => {
    try {
      const storageKey = `image-editor-state-${imageUrl}`;
      const savedData = localStorage.getItem(storageKey);

      if (savedData) {
        const editorState: EditorState = JSON.parse(savedData);

        // Restore all state at once
        actions.restoreState({
          canvas: {
            width: editorState.canvasWidth,
            height: editorState.canvasHeight,
            backgroundColor: editorState.backgroundColor,
            zoom: editorState.zoom,
          },
          elements: {
            images: editorState.imageElements,
            text: editorState.textElements,
            shapes: editorState.shapeElements,
            drawings: editorState.drawingElements,
          },
          counters: {
            image: editorState.imageCounter,
            text: editorState.textCounter,
            shape: editorState.shapeCounter,
            drawing: editorState.drawingCounter,
          },
        });

        // Save initial state to history
        actions.saveState();
      }
    } catch (error) {
      console.error("Failed to load from localStorage:", error);
    }
  }, [imageUrl, actions]);

  // Load saved state on mount
  useEffect(() => {
    loadFromLocalStorage();
  }, [loadFromLocalStorage]);

  // Calculate initial fit-to-viewport zoom
  useEffect(() => {
    if (!canvasContainerRef.current || isInitialZoomSet) return;

    const calculateFitZoom = () => {
      const container = canvasContainerRef.current;
      if (!container) return;

      const availableWidth = container.clientWidth;
      const availableHeight = container.clientHeight;

      // Calculate zoom to fit exactly in viewport
      const fitZoom = Math.min(
        availableWidth / canvasWidth,
        availableHeight / canvasHeight
      );

      actions.setZoom(fitZoom);
      setIsInitialZoomSet(true);
    };

    // Small delay to ensure DOM is ready
    const timeoutId = setTimeout(calculateFitZoom, 100);
    return () => clearTimeout(timeoutId);
  }, [canvasWidth, canvasHeight, isInitialZoomSet, actions]);

  // Handle image drag end
  const handleImageUpdate = (id: string, updates: Partial<ImageElement>) => {
    actions.updateImage(id, updates);
    actions.saveState();
  };

  // Update text element
  const handleTextUpdate = (id: string, updates: Partial<TextElement>) => {
    actions.updateText(id, updates);
    actions.saveState();
  };

  // Update shape element
  const handleShapeUpdate = (id: string, updates: Partial<ShapeElement>) => {
    actions.updateShape(id, updates);
    actions.saveState();
  };

  // Create drawing element
  const handleDrawingCreate = (drawing: DrawingElement) => {
    actions.addDrawing(drawing);
    actions.saveState();
  };

  // Update drawing element
  const handleDrawingUpdate = (
    id: string,
    updates: Partial<DrawingElement>
  ) => {
    actions.updateDrawing(id, updates);
    actions.saveState();
  };

  // Handle image selection and disable drawing mode
  const handleImageSelect = (id: string | null) => {
    actions.setSelection(id ? "image" : null, id);
    if (id !== null) {
      setIsDrawingMode(false);
    }
  };

  // Handle text selection and disable drawing mode
  const handleTextSelect = (id: string | null) => {
    actions.setSelection(id ? "text" : null, id);
    if (id !== null) {
      setIsDrawingMode(false);
    }
  };

  // Handle shape selection and disable drawing mode
  const handleShapeSelect = (id: string | null) => {
    actions.setSelection(id ? "shape" : null, id);
    if (id !== null) {
      setIsDrawingMode(false);
    }
  };

  // Handle drawing selection and disable drawing mode
  const handleDrawingSelect = (id: string | null) => {
    actions.setSelection(id ? "drawing" : null, id);
    if (id !== null) {
      setIsDrawingMode(false);
    }
  };

  // Delete selected element (image, text, shape, or drawing)
  const handleDeleteSelected = () => {
    if (selectedImageId) {
      actions.deleteImage(selectedImageId);
      actions.saveState();
    } else if (selectedTextId) {
      actions.deleteText(selectedTextId);
      actions.saveState();
    } else if (selectedShapeId) {
      actions.deleteShape(selectedShapeId);
      actions.saveState();
    } else if (selectedDrawingId) {
      actions.deleteDrawing(selectedDrawingId);
      actions.saveState();
    }
  };

  // Get selected elements
  const selectedImage = imageElements?.find(
    (img) => img.id === selectedImageId
  );
  const selectedText = textElements?.find((t) => t.id === selectedTextId);
  const selectedShape = shapeElements?.find((s) => s.id === selectedShapeId);
  const selectedDrawing = drawingElements?.find(
    (d) => d.id === selectedDrawingId
  );

  // Handle deselecting all elements (called from KonvaCanvas when clicking outside stage)
  const handleDeselectAll = () => {
    handleImageSelect(null);
    handleTextSelect(null);
    handleShapeSelect(null);
    handleDrawingSelect(null);
  };

  return (
    <div className="flex flex-col h-full w-[calc(100dvw-3rem)] bg-background overflow-hidden">
      {/* Top Header */}
      <Topbar
        onBack={() => router.back()}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={historyState.past.length > 0}
        canRedo={historyState.future.length > 0}
        onDelete={handleDeleteSelected}
        canDelete={
          !!(
            selectedImageId ||
            selectedTextId ||
            selectedShapeId ||
            selectedDrawingId
          )
        }
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onSave={handleSaveToLocalStorage}
        onExport={handleExport}
      />

      {/* Main Layout: 3 Columns */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Left Sidebar - Tools */}
        <Sidebar>
          {/* New Feature Components */}
          <TextToolButton />
          <ImageToolButton />
          <ShapeToolButton />
          <DrawingToolButton
            isDrawingMode={isDrawingMode}
            onToggleDrawingMode={() => {
              setIsDrawingMode(!isDrawingMode);
              setShowLayersPanel(false);
            }}
          />

          <Button
            variant={showLayersPanel ? "default" : "ghost"}
            size="icon"
            className="w-14 h-14 flex flex-col gap-1"
            onClick={() => {
              setShowLayersPanel(!showLayersPanel);
              setIsDrawingMode(false);
            }}
          >
            <Layers className="h-5 w-5" />
            <span className="text-xs">Layers</span>
          </Button>
        </Sidebar>

        {/* Center - Canvas Area */}
        <div ref={canvasContainerRef} className="flex-1 bg-muted/20 min-w-0">
          <KonvaCanvas
            canvasWidth={canvasWidth}
            canvasHeight={canvasHeight}
            backgroundColor={backgroundColor}
            zoom={zoom}
            imageElements={imageElements}
            textElements={textElements}
            shapeElements={shapeElements}
            drawingElements={drawingElements}
            selectedImageId={selectedImageId}
            selectedTextId={selectedTextId}
            selectedShapeId={selectedShapeId}
            selectedDrawingId={selectedDrawingId}
            isDrawingMode={isDrawingMode}
            onImageUpdate={handleImageUpdate}
            onTextUpdate={handleTextUpdate}
            onShapeUpdate={handleShapeUpdate}
            onDrawingCreate={handleDrawingCreate}
            onDrawingUpdate={handleDrawingUpdate}
            onImageSelect={handleImageSelect}
            onDrawingSelect={handleDrawingSelect}
            onTextSelect={handleTextSelect}
            onShapeSelect={handleShapeSelect}
            onStageRef={handleStageRef}
            onDeselectAll={handleDeselectAll}
          />
        </div>

        {/* Right Sidebar - Properties */}
        <RightPane title={showLayersPanel ? "Layers" : "Properties"}>
          {showLayersPanel ? (
            <LayersPanel />
          ) : selectedImage ? (
            <ImageProperties />
          ) : selectedText ? (
            <TextProperties />
          ) : selectedShape ? (
            <ShapeProperties />
          ) : selectedDrawing ? (
            <DrawingProperties />
          ) : (
            <>
              {/* Canvas Properties */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Canvas Settings
                </label>
              </div>

              <Separator />

              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Background
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => {
                      actions.updateCanvas({ backgroundColor: e.target.value });
                      actions.saveState();
                    }}
                    className="w-12 h-10 border rounded-md cursor-pointer"
                  />
                  <input
                    type="text"
                    value={backgroundColor}
                    onChange={(e) => {
                      actions.updateCanvas({ backgroundColor: e.target.value });
                      actions.saveState();
                    }}
                    className="flex-1 px-2 py-1 text-sm border rounded-md bg-background"
                  />
                </div>
              </div>
            </>
          )}
        </RightPane>
      </div>
    </div>
  );
}
