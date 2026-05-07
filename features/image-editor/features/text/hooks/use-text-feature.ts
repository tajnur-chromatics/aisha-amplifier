/**
 * Text Feature Hook
 * Manages text elements using EditorContext
 */

import { useEditor } from "../../../core/editor-context";
import type { TextElement } from "../../../core/types";

export function useTextFeature() {
  const { elements, selection, counters, actions } = useEditor();

  // Get selected text element
  const selectedText =
    selection.type === "text" && selection.id
      ? elements.text.find((t) => t.id === selection.id)
      : null;

  // Add new text element
  const addText = (type: "header" | "subheader" | "body") => {
    const fontSizes = {
      header: 48,
      subheader: 32,
      body: 24,
    };

    const newText: TextElement = {
      id: `text-${Date.now()}`,
      text: type === "header" ? "Header" : type === "subheader" ? "Subheader" : "Body text",
      x: 100,
      y: 100,
      fontSize: fontSizes[type],
      fontFamily: "Inter",
      fill: "#000000",
      fontStyle: "normal",
      visible: true,
      zIndex: Date.now(),
      name: `Text ${counters.text}`,
    };

    actions.addText(newText);
    actions.setSelection("text", newText.id);
    actions.saveState();
  };

  // Update text element
  const updateText = (id: string, updates: Partial<TextElement>) => {
    actions.updateText(id, updates);
  };

  // Delete text element
  const deleteText = (id: string) => {
    actions.deleteText(id);
    actions.saveState();
  };

  // Select text element
  const selectText = (id: string | null) => {
    actions.setSelection("text", id);
  };

  return {
    // State
    textElements: elements.text,
    selectedText,
    selectedTextId: selection.type === "text" ? selection.id : null,

    // Actions
    addText,
    updateText,
    deleteText,
    selectText,
  };
}
