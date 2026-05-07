"use client";

/**
 * Image Editor - Core Context
 * Central state management for the plugin-based image editor
 */

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useMemo,
  ReactNode,
} from "react";
import type {
  EditorContextValue,
  CanvasState,
  ImageElement,
  TextElement,
  ShapeElement,
  DrawingElement,
  SelectionType,
} from "./types";

// ============================================================================
// Context Definition
// ============================================================================

const EditorContext = createContext<EditorContextValue | undefined>(undefined);

// ============================================================================
// Action Types
// ============================================================================

type EditorAction =
  | { type: "SET_SELECTION"; payload: { selectionType: SelectionType; id: string | null } }
  | { type: "UPDATE_CANVAS"; payload: Partial<EditorContextValue["canvas"]> }
  | { type: "SET_ZOOM"; payload: number }
  | { type: "ADD_IMAGE"; payload: ImageElement }
  | { type: "UPDATE_IMAGE"; payload: { id: string; updates: Partial<ImageElement> } }
  | { type: "DELETE_IMAGE"; payload: string }
  | { type: "ADD_TEXT"; payload: TextElement }
  | { type: "UPDATE_TEXT"; payload: { id: string; updates: Partial<TextElement> } }
  | { type: "DELETE_TEXT"; payload: string }
  | { type: "ADD_SHAPE"; payload: ShapeElement }
  | { type: "UPDATE_SHAPE"; payload: { id: string; updates: Partial<ShapeElement> } }
  | { type: "DELETE_SHAPE"; payload: string }
  | { type: "ADD_DRAWING"; payload: DrawingElement }
  | { type: "UPDATE_DRAWING"; payload: { id: string; updates: Partial<DrawingElement> } }
  | { type: "DELETE_DRAWING"; payload: string }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "SAVE_STATE" }
  | { type: "TOGGLE_VISIBILITY"; payload: { elementType: SelectionType; id: string } }
  | { type: "UPDATE_ZINDEX"; payload: { elementType: SelectionType; id: string; zIndex: number } }
  | { type: "RENAME_LAYER"; payload: { elementType: SelectionType; id: string; name: string } }
  | { type: "RESTORE_STATE"; payload: {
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
    } };

// ============================================================================
// Initial State
// ============================================================================

interface EditorReducerState extends Omit<EditorContextValue, "actions"> {}

const createInitialState = (imageUrl: string): EditorReducerState => {
  // Create the base image element
  const baseImage: ImageElement = {
    id: "base-image",
    url: imageUrl,
    x: 0,
    y: 0,
    width: 1080, // Will be computed by ImageRenderer
    height: 1080,
    visible: true,
    zIndex: 0,
    name: "Background Image",
  };

  return {
    canvas: {
      width: 1080,
      height: 1080,
      backgroundColor: "#ffffff",
      zoom: 1,
    },
    selection: {
      type: null,
      id: null,
    },
    elements: {
      images: [baseImage],
      text: [],
      shapes: [],
      drawings: [],
    },
    history: {
      past: [],
      present: {
        canvasWidth: 1080,
        canvasHeight: 1080,
        backgroundColor: "#ffffff",
        imageElements: [baseImage],
        textElements: [],
        shapeElements: [],
        drawingElements: [],
      },
      future: [],
    },
    counters: {
      image: 1,
      text: 1,
      shape: 1,
      drawing: 1,
    },
  };
};

// ============================================================================
// Reducer
// ============================================================================

function editorReducer(
  state: EditorReducerState,
  action: EditorAction
): EditorReducerState {
  switch (action.type) {
    case "SET_SELECTION":
      return {
        ...state,
        selection: {
          type: action.payload.selectionType,
          id: action.payload.id,
        },
      };

    case "UPDATE_CANVAS":
      return {
        ...state,
        canvas: {
          ...state.canvas,
          ...action.payload,
        },
      };

    case "SET_ZOOM":
      return {
        ...state,
        canvas: {
          ...state.canvas,
          zoom: action.payload,
        },
      };

    case "ADD_IMAGE":
      return {
        ...state,
        elements: {
          ...state.elements,
          images: [...state.elements.images, action.payload],
        },
        counters: {
          ...state.counters,
          image: state.counters.image + 1,
        },
      };

    case "UPDATE_IMAGE":
      return {
        ...state,
        elements: {
          ...state.elements,
          images: state.elements.images.map((image) =>
            image.id === action.payload.id
              ? { ...image, ...action.payload.updates }
              : image
          ),
        },
      };

    case "DELETE_IMAGE":
      return {
        ...state,
        elements: {
          ...state.elements,
          images: state.elements.images.filter(
            (image) => image.id !== action.payload
          ),
        },
        selection:
          state.selection.id === action.payload
            ? { type: null, id: null }
            : state.selection,
      };

    case "ADD_TEXT":
      return {
        ...state,
        elements: {
          ...state.elements,
          text: [...state.elements.text, action.payload],
        },
        counters: {
          ...state.counters,
          text: state.counters.text + 1,
        },
      };

    case "UPDATE_TEXT":
      return {
        ...state,
        elements: {
          ...state.elements,
          text: state.elements.text.map((text) =>
            text.id === action.payload.id
              ? { ...text, ...action.payload.updates }
              : text
          ),
        },
      };

    case "DELETE_TEXT":
      return {
        ...state,
        elements: {
          ...state.elements,
          text: state.elements.text.filter((text) => text.id !== action.payload),
        },
        selection:
          state.selection.id === action.payload
            ? { type: null, id: null }
            : state.selection,
      };

    case "ADD_SHAPE":
      return {
        ...state,
        elements: {
          ...state.elements,
          shapes: [...state.elements.shapes, action.payload],
        },
        counters: {
          ...state.counters,
          shape: state.counters.shape + 1,
        },
      };

    case "UPDATE_SHAPE":
      return {
        ...state,
        elements: {
          ...state.elements,
          shapes: state.elements.shapes.map((shape) =>
            shape.id === action.payload.id
              ? { ...shape, ...action.payload.updates }
              : shape
          ),
        },
      };

    case "DELETE_SHAPE":
      return {
        ...state,
        elements: {
          ...state.elements,
          shapes: state.elements.shapes.filter(
            (shape) => shape.id !== action.payload
          ),
        },
        selection:
          state.selection.id === action.payload
            ? { type: null, id: null }
            : state.selection,
      };

    case "ADD_DRAWING":
      return {
        ...state,
        elements: {
          ...state.elements,
          drawings: [...state.elements.drawings, action.payload],
        },
        counters: {
          ...state.counters,
          drawing: state.counters.drawing + 1,
        },
      };

    case "UPDATE_DRAWING":
      return {
        ...state,
        elements: {
          ...state.elements,
          drawings: state.elements.drawings.map((drawing) =>
            drawing.id === action.payload.id
              ? { ...drawing, ...action.payload.updates }
              : drawing
          ),
        },
      };

    case "DELETE_DRAWING":
      return {
        ...state,
        elements: {
          ...state.elements,
          drawings: state.elements.drawings.filter(
            (drawing) => drawing.id !== action.payload
          ),
        },
        selection:
          state.selection.id === action.payload
            ? { type: null, id: null }
            : state.selection,
      };

    case "TOGGLE_VISIBILITY": {
      const { elementType, id } = action.payload;

      if (elementType === "image") {
        return {
          ...state,
          elements: {
            ...state.elements,
            images: state.elements.images.map((image) =>
              image.id === id ? { ...image, visible: !image.visible } : image
            ),
          },
        };
      } else if (elementType === "text") {
        return {
          ...state,
          elements: {
            ...state.elements,
            text: state.elements.text.map((text) =>
              text.id === id ? { ...text, visible: !text.visible } : text
            ),
          },
        };
      } else if (elementType === "shape") {
        return {
          ...state,
          elements: {
            ...state.elements,
            shapes: state.elements.shapes.map((shape) =>
              shape.id === id ? { ...shape, visible: !shape.visible } : shape
            ),
          },
        };
      } else if (elementType === "drawing") {
        return {
          ...state,
          elements: {
            ...state.elements,
            drawings: state.elements.drawings.map((drawing) =>
              drawing.id === id
                ? { ...drawing, visible: !drawing.visible }
                : drawing
            ),
          },
        };
      }
      return state;
    }

    case "UPDATE_ZINDEX": {
      const { elementType, id, zIndex } = action.payload;

      if (elementType === "image") {
        return {
          ...state,
          elements: {
            ...state.elements,
            images: state.elements.images.map((image) =>
              image.id === id ? { ...image, zIndex } : image
            ),
          },
        };
      } else if (elementType === "text") {
        return {
          ...state,
          elements: {
            ...state.elements,
            text: state.elements.text.map((text) =>
              text.id === id ? { ...text, zIndex } : text
            ),
          },
        };
      } else if (elementType === "shape") {
        return {
          ...state,
          elements: {
            ...state.elements,
            shapes: state.elements.shapes.map((shape) =>
              shape.id === id ? { ...shape, zIndex } : shape
            ),
          },
        };
      } else if (elementType === "drawing") {
        return {
          ...state,
          elements: {
            ...state.elements,
            drawings: state.elements.drawings.map((drawing) =>
              drawing.id === id ? { ...drawing, zIndex } : drawing
            ),
          },
        };
      }
      return state;
    }

    case "RENAME_LAYER": {
      const { elementType, id, name } = action.payload;

      if (elementType === "image") {
        return {
          ...state,
          elements: {
            ...state.elements,
            images: state.elements.images.map((image) =>
              image.id === id ? { ...image, name } : image
            ),
          },
        };
      } else if (elementType === "text") {
        return {
          ...state,
          elements: {
            ...state.elements,
            text: state.elements.text.map((text) =>
              text.id === id ? { ...text, name } : text
            ),
          },
        };
      } else if (elementType === "shape") {
        return {
          ...state,
          elements: {
            ...state.elements,
            shapes: state.elements.shapes.map((shape) =>
              shape.id === id ? { ...shape, name } : shape
            ),
          },
        };
      } else if (elementType === "drawing") {
        return {
          ...state,
          elements: {
            ...state.elements,
            drawings: state.elements.drawings.map((drawing) =>
              drawing.id === id ? { ...drawing, name } : drawing
            ),
          },
        };
      }
      return state;
    }

    case "SAVE_STATE": {
      const currentState: CanvasState = {
        canvasWidth: state.canvas.width,
        canvasHeight: state.canvas.height,
        backgroundColor: state.canvas.backgroundColor,
        imageElements: state.elements.images,
        textElements: state.elements.text,
        shapeElements: state.elements.shapes,
        drawingElements: state.elements.drawings,
      };

      return {
        ...state,
        history: {
          past: [...state.history.past, state.history.present],
          present: currentState,
          future: [],
        },
      };
    }

    case "UNDO": {
      if (state.history.past.length === 0) return state;

      const previous = state.history.past[state.history.past.length - 1];
      const newPast = state.history.past.slice(0, -1);

      return {
        ...state,
        canvas: {
          ...state.canvas,
          width: previous.canvasWidth,
          height: previous.canvasHeight,
          backgroundColor: previous.backgroundColor,
        },
        elements: {
          images: previous.imageElements,
          text: previous.textElements,
          shapes: previous.shapeElements,
          drawings: previous.drawingElements,
        },
        history: {
          past: newPast,
          present: previous,
          future: [state.history.present, ...state.history.future],
        },
      };
    }

    case "REDO": {
      if (state.history.future.length === 0) return state;

      const next = state.history.future[0];
      const newFuture = state.history.future.slice(1);

      return {
        ...state,
        canvas: {
          ...state.canvas,
          width: next.canvasWidth,
          height: next.canvasHeight,
          backgroundColor: next.backgroundColor,
        },
        elements: {
          images: next.imageElements,
          text: next.textElements,
          shapes: next.shapeElements,
          drawings: next.drawingElements,
        },
        history: {
          past: [...state.history.past, state.history.present],
          present: next,
          future: newFuture,
        },
      };
    }

    case "RESTORE_STATE": {
      return {
        ...state,
        canvas: {
          ...state.canvas,
          ...action.payload.canvas,
        },
        elements: action.payload.elements,
        counters: action.payload.counters,
      };
    }

    default:
      return state;
  }
}

// ============================================================================
// Provider Component
// ============================================================================

interface EditorProviderProps {
  imageUrl: string;
  children: ReactNode;
}

export function EditorProvider({ imageUrl, children }: EditorProviderProps) {
  const [state, dispatch] = useReducer(
    editorReducer,
    createInitialState(imageUrl)
  );

  // Actions
  const actions = useMemo(
    () => ({
      setSelection: (type: SelectionType, id: string | null) =>
        dispatch({ type: "SET_SELECTION", payload: { selectionType: type, id } }),

      updateCanvas: (updates: Partial<EditorContextValue["canvas"]>) =>
        dispatch({ type: "UPDATE_CANVAS", payload: updates }),

      setZoom: (zoom: number) => dispatch({ type: "SET_ZOOM", payload: zoom }),

      addImage: (image: ImageElement) =>
        dispatch({ type: "ADD_IMAGE", payload: image }),

      updateImage: (id: string, updates: Partial<ImageElement>) =>
        dispatch({ type: "UPDATE_IMAGE", payload: { id, updates } }),

      deleteImage: (id: string) =>
        dispatch({ type: "DELETE_IMAGE", payload: id }),

      addText: (text: TextElement) =>
        dispatch({ type: "ADD_TEXT", payload: text }),

      updateText: (id: string, updates: Partial<TextElement>) =>
        dispatch({ type: "UPDATE_TEXT", payload: { id, updates } }),

      deleteText: (id: string) =>
        dispatch({ type: "DELETE_TEXT", payload: id }),

      addShape: (shape: ShapeElement) =>
        dispatch({ type: "ADD_SHAPE", payload: shape }),

      updateShape: (id: string, updates: Partial<ShapeElement>) =>
        dispatch({ type: "UPDATE_SHAPE", payload: { id, updates } }),

      deleteShape: (id: string) =>
        dispatch({ type: "DELETE_SHAPE", payload: id }),

      addDrawing: (drawing: DrawingElement) =>
        dispatch({ type: "ADD_DRAWING", payload: drawing }),

      updateDrawing: (id: string, updates: Partial<DrawingElement>) =>
        dispatch({ type: "UPDATE_DRAWING", payload: { id, updates } }),

      deleteDrawing: (id: string) =>
        dispatch({ type: "DELETE_DRAWING", payload: id }),

      undo: () => dispatch({ type: "UNDO" }),

      redo: () => dispatch({ type: "REDO" }),

      saveState: () => dispatch({ type: "SAVE_STATE" }),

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
      }) => dispatch({ type: "RESTORE_STATE", payload }),

      toggleVisibility: (elementType: SelectionType, id: string) =>
        dispatch({ type: "TOGGLE_VISIBILITY", payload: { elementType, id } }),

      updateZIndex: (elementType: SelectionType, id: string, zIndex: number) =>
        dispatch({ type: "UPDATE_ZINDEX", payload: { elementType, id, zIndex } }),

      renameLine: (elementType: SelectionType, id: string, name: string) =>
        dispatch({ type: "RENAME_LAYER", payload: { elementType, id, name } }),
    }),
    []
  );

  const value = useMemo(
    () => ({
      ...state,
      actions,
    }),
    [state, actions]
  );

  return (
    <EditorContext.Provider value={value}>{children}</EditorContext.Provider>
  );
}

// ============================================================================
// Hook
// ============================================================================

export function useEditor(): EditorContextValue {
  const context = useContext(EditorContext);

  if (!context) {
    throw new Error("useEditor must be used within EditorProvider");
  }

  return context;
}
