/**
 * useHistory Hook
 * Manages undo/redo history
 */

import { useEditor } from "../editor-context";

export function useHistory() {
  const { history, actions } = useEditor();

  return {
    // History state
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    historyLength: history.past.length,

    // Actions
    undo: actions.undo,
    redo: actions.redo,
    saveState: actions.saveState,
  };
}
