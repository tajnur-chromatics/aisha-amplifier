/**
 * Drawing Feature Hook
 */

import { useEditor } from "../../../core/editor-context";
import type { DrawingElement } from "../../../core/types";

export function useDrawingFeature() {
  const { elements, selection, counters, actions } = useEditor();

  const selectedDrawing =
    selection.type === "drawing" && selection.id
      ? elements.drawings.find((d) => d.id === selection.id)
      : null;

  const addDrawing = (drawing: DrawingElement) => {
    actions.addDrawing(drawing);
    actions.saveState();
  };

  const updateDrawing = (id: string, updates: Partial<DrawingElement>) => {
    actions.updateDrawing(id, updates);
  };

  const deleteDrawing = (id: string) => {
    actions.deleteDrawing(id);
    actions.saveState();
  };

  const selectDrawing = (id: string | null) => {
    actions.setSelection("drawing", id);
  };

  return {
    drawingElements: elements.drawings,
    selectedDrawing,
    selectedDrawingId: selection.type === "drawing" ? selection.id : null,
    addDrawing,
    updateDrawing,
    deleteDrawing,
    selectDrawing,
  };
}
