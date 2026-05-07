/**
 * Layers Feature Hook
 */

import { useEditor } from "../../../core/editor-context";
import type { LayerItem, SelectionType } from "../../../core/types";

export function useLayersFeature() {
  const { elements, actions } = useEditor();

  // Build layers list from all elements
  const layers: LayerItem[] = [
    ...(elements.images || []).map((image) => ({
      id: image.id,
      type: "image" as const,
      name: image.name,
      visible: image.visible,
      zIndex: image.zIndex,
      element: image,
    })),
    ...(elements.text || []).map((text) => ({
      id: text.id,
      type: "text" as const,
      name: text.name,
      visible: text.visible,
      zIndex: text.zIndex,
      element: text,
    })),
    ...(elements.shapes || []).map((shape) => ({
      id: shape.id,
      type: "shape" as const,
      name: shape.name,
      visible: shape.visible,
      zIndex: shape.zIndex,
      element: shape,
    })),
    ...(elements.drawings || []).map((drawing) => ({
      id: drawing.id,
      type: "drawing" as const,
      name: drawing.name,
      visible: drawing.visible,
      zIndex: drawing.zIndex,
      element: drawing,
    })),
  ].sort((a, b) => b.zIndex - a.zIndex);

  const toggleVisibility = (type: SelectionType, id: string) => {
    actions.toggleVisibility(type, id);
  };

  const updateZIndex = (type: SelectionType, id: string, zIndex: number) => {
    actions.updateZIndex(type, id, zIndex);
  };

  const renameLayer = (type: SelectionType, id: string, name: string) => {
    actions.renameLine(type, id, name);
  };

  const deleteLayer = (type: SelectionType, id: string) => {
    if (type === "image") {
      actions.deleteImage(id);
    } else if (type === "text") {
      actions.deleteText(id);
    } else if (type === "shape") {
      actions.deleteShape(id);
    } else if (type === "drawing") {
      actions.deleteDrawing(id);
    }
    actions.saveState();
  };

  const reorderLayers = (activeId: string, overId: string) => {
    // Get current sorted array (by zIndex descending - highest first)
    const sortedLayers = [...layers].sort((a, b) => b.zIndex - a.zIndex);

    const oldIndex = sortedLayers.findIndex((layer) => layer.id === activeId);
    const newIndex = sortedLayers.findIndex((layer) => layer.id === overId);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    // Reorder the array
    const reorderedLayers = [...sortedLayers];
    const [movedItem] = reorderedLayers.splice(oldIndex, 1);
    reorderedLayers.splice(newIndex, 0, movedItem);

    // Update z-index based on new order (highest zIndex at top of list)
    reorderedLayers.forEach((layer, idx) => {
      const newZIndex = reorderedLayers.length - idx;
      updateZIndex(layer.type as SelectionType, layer.id, newZIndex);
    });

    actions.saveState();
  };

  return {
    layers,
    toggleVisibility,
    updateZIndex,
    renameLayer,
    deleteLayer,
    reorderLayers,
  };
}
