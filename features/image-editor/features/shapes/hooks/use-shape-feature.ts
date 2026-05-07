/**
 * Shape Feature Hook
 * Manages shape elements using EditorContext
 */

import { useEditor } from "../../../core/editor-context";
import type { ShapeElement, ShapeType } from "../../../core/types";

export function useShapeFeature() {
  const { elements, selection, counters, actions } = useEditor();

  const selectedShape =
    selection.type === "shape" && selection.id
      ? elements.shapes.find((s) => s.id === selection.id)
      : null;

  const addShape = (type: ShapeType) => {
    const newShape: ShapeElement = {
      id: `shape-${Date.now()}`,
      type,
      x: 200,
      y: 200,
      width: 100,
      height: 100,
      fill: "#3b82f6",
      stroke: "#1e40af",
      strokeWidth: 2,
      rotation: 0,
      visible: true,
      zIndex: Date.now(),
      name: `Shape ${counters.shape}`,
      shadowEnabled: false,
      shadowBlur: 10,
      shadowOffsetX: 5,
      shadowOffsetY: 5,
      shadowOpacity: 0.5,
      shadowColor: "#000000",
    };

    actions.addShape(newShape);
    actions.setSelection("shape", newShape.id);
    actions.saveState();
  };

  const updateShape = (id: string, updates: Partial<ShapeElement>) => {
    actions.updateShape(id, updates);
  };

  const deleteShape = (id: string) => {
    actions.deleteShape(id);
    actions.saveState();
  };

  const selectShape = (id: string | null) => {
    actions.setSelection("shape", id);
  };

  return {
    shapeElements: elements.shapes,
    selectedShape,
    selectedShapeId: selection.type === "shape" ? selection.id : null,
    addShape,
    updateShape,
    deleteShape,
    selectShape,
  };
}
