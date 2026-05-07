/**
 * Image Editor - Core Types
 * Shared type definitions for the plugin-based image editor
 */

import { ReactNode } from "react";

// ============================================================================
// Element Types (Extracted from image-editor-presentation.tsx)
// ============================================================================

export interface TextElement {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  fill: string;
  fontStyle: string;
  visible: boolean;
  zIndex: number;
  name: string;
}

export type ShapeType =
  | "rectangle"
  | "circle"
  | "star"
  | "triangle"
  | "arrow-right"
  | "arrow-left"
  | "arrow-down"
  | "arrow-up"
  | "diamond"
  | "pentagon"
  | "hexagon";

export interface ShapeElement {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  rotation?: number;
  visible: boolean;
  zIndex: number;
  name: string;
  // Shadow properties
  shadowEnabled?: boolean;
  shadowBlur?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  shadowOpacity?: number;
  shadowColor?: string;
}

export interface DrawingElement {
  id: string;
  points: number[]; // [x1, y1, x2, y2, ...]
  stroke: string;
  strokeWidth: number;
  opacity: number;
  visible: boolean;
  zIndex: number;
  name: string;
}

export interface ImageElement {
  id: string;
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
  zIndex: number;
  name: string;
  // Transform properties
  rotation?: number;
  scale?: number; // Will be converted to width/height internally
  scaleX?: number; // -1 for horizontal flip, 1 for normal
  scaleY?: number; // -1 for vertical flip, 1 for normal
  // Effect properties
  opacity?: number;
  filters?: {
    brightness?: number; // -1 to 1
    contrast?: number; // -100 to 100
    saturation?: number; // -2 to 10 (for future implementation)
    blur?: number; // 0 to 40
    grayscale?: boolean;
  };
  // Crop properties (for future crop feature)
  cropData?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface LayerItem {
  id: string;
  type: "image" | "text" | "shape" | "drawing";
  name: string;
  visible: boolean;
  zIndex: number;
  element?: ImageElement | TextElement | ShapeElement | DrawingElement;
}

// ============================================================================
// State Types
// ============================================================================

export interface CanvasState {
  canvasWidth: number;
  canvasHeight: number;
  backgroundColor: string;
  imageElements: ImageElement[];
  textElements: TextElement[];
  shapeElements: ShapeElement[];
  drawingElements: DrawingElement[];
}

export interface EditorState {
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

// ============================================================================
// Selection Types
// ============================================================================

export type SelectionType = "text" | "shape" | "drawing" | "image" | null;

export interface SelectionState {
  type: SelectionType;
  id: string | null;
}

// ============================================================================
// Base Element Interface
// ============================================================================

export interface BaseElement {
  id: string;
  type: string;
  visible: boolean;
  zIndex: number;
  name: string;
  x?: number;
  y?: number;
}

// ============================================================================
// Plugin System Types
// ============================================================================

export interface EditorPlugin {
  /** Unique plugin identifier */
  id: string;

  /** Display name */
  name: string;

  /** Optional icon for toolbar */
  icon?: ReactNode;

  /** Toolbar button component (rendered in left sidebar) */
  toolbarButton?: ReactNode;

  /** Properties panel component (rendered in right pane) */
  propertiesPanel?: ReactNode;

  /** Canvas renderer component (rendered on canvas) */
  canvasRenderer?: ReactNode;

  /** State reducer for plugin-specific state */
  reducer?: (state: any, action: any) => any;

  /** Custom hook for feature-specific logic */
  useFeature?: () => any;

  /** Plugin lifecycle - called when plugin is mounted */
  onMount?: () => void;

  /** Plugin lifecycle - called when plugin is unmounted */
  onUnmount?: () => void;

  /** Plugin lifecycle - called when plugin is activated */
  onActivate?: () => void;

  /** Plugin lifecycle - called when plugin is deactivated */
  onDeactivate?: () => void;
}

// ============================================================================
// Context Types
// ============================================================================

export interface EditorContextValue {
  // Canvas state
  canvas: {
    width: number;
    height: number;
    backgroundColor: string;
    zoom: number;
  };

  // Selection state
  selection: SelectionState;

  // Elements
  elements: {
    images: ImageElement[];
    text: TextElement[];
    shapes: ShapeElement[];
    drawings: DrawingElement[];
  };

  // History
  history: {
    past: CanvasState[];
    present: CanvasState;
    future: CanvasState[];
  };

  // Counters
  counters: {
    image: number;
    text: number;
    shape: number;
    drawing: number;
  };

  // Actions
  actions: {
    // Selection
    setSelection: (type: SelectionType, id: string | null) => void;

    // Canvas
    updateCanvas: (updates: Partial<EditorContextValue["canvas"]>) => void;
    setZoom: (zoom: number) => void;

    // Images
    addImage: (image: ImageElement) => void;
    updateImage: (id: string, updates: Partial<ImageElement>) => void;
    deleteImage: (id: string) => void;

    // Text
    addText: (text: TextElement) => void;
    updateText: (id: string, updates: Partial<TextElement>) => void;
    deleteText: (id: string) => void;

    // Shapes
    addShape: (shape: ShapeElement) => void;
    updateShape: (id: string, updates: Partial<ShapeElement>) => void;
    deleteShape: (id: string) => void;

    // Drawings
    addDrawing: (drawing: DrawingElement) => void;
    updateDrawing: (id: string, updates: Partial<DrawingElement>) => void;
    deleteDrawing: (id: string) => void;

    // History
    undo: () => void;
    redo: () => void;
    saveState: () => void;
    restoreState: (payload: {
      canvas: Partial<EditorContextValue["canvas"]>;
      elements: {
        images: ImageElement[];
        text: TextElement[];
        shapes: ShapeElement[];
        drawings: DrawingElement[];
      };
      counters: {
        image: number;
        text: number;
        shape: number;
        drawing: number;
      };
    }) => void;

    // Layers
    toggleVisibility: (type: SelectionType, id: string) => void;
    updateZIndex: (type: SelectionType, id: string, zIndex: number) => void;
    renameLine: (type: SelectionType, id: string, name: string) => void;
  };
}

// ============================================================================
// Plugin Registry Types
// ============================================================================

export interface PluginRegistry {
  plugins: Map<string, EditorPlugin>;
  activePluginId: string | null;
}

// ============================================================================
// Tool Types
// ============================================================================

export type ToolType =
  | "select"
  | "text"
  | "image"
  | "shape"
  | "drawing"
  | "layers";

export interface Tool {
  id: ToolType;
  name: string;
  icon: ReactNode;
  isActive: boolean;
}
