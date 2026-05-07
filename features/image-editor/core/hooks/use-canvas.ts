/**
 * useCanvas Hook
 * Manages canvas state (size, background, zoom)
 */

import { useEditor } from "../editor-context";

export function useCanvas() {
  const { canvas, actions } = useEditor();

  return {
    // Canvas state
    width: canvas.width,
    height: canvas.height,
    backgroundColor: canvas.backgroundColor,
    zoom: canvas.zoom,

    // Actions
    updateCanvas: actions.updateCanvas,
    setZoom: actions.setZoom,
    setBackgroundColor: (color: string) =>
      actions.updateCanvas({ backgroundColor: color }),
    setCanvasSize: (width: number, height: number) =>
      actions.updateCanvas({ width, height }),

    // Zoom helpers
    zoomIn: () => actions.setZoom(Math.min(canvas.zoom + 0.1, 3)),
    zoomOut: () => actions.setZoom(Math.max(canvas.zoom - 0.1, 0.1)),
    resetZoom: () => actions.setZoom(1),
  };
}
