/**
 * useSelection Hook
 * Manages element selection state
 */

import { useEditor } from "../editor-context";
import type { SelectionType } from "../types";

export function useSelection() {
  const { selection, actions } = useEditor();

  return {
    // Current selection
    selectionType: selection.type,
    selectedId: selection.id,
    isSelected: (type: SelectionType, id: string) =>
      selection.type === type && selection.id === id,

    // Actions
    select: (type: SelectionType, id: string) =>
      actions.setSelection(type, id),
    deselect: () => actions.setSelection(null, null),
    clearSelection: () => actions.setSelection(null, null),
  };
}
