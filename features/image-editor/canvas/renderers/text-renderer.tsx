"use client";

import { useEffect, useRef } from "react";
import { Text, Transformer } from "react-konva";
import type { TextElement } from "../../core/types";

interface TextRendererProps {
  textElements: TextElement[];
  selectedTextId: string | null;
  isDrawingMode: boolean;
  onTextUpdate: (id: string, updates: Partial<TextElement>) => void;
  onTextSelect: (id: string | null) => void;
}

interface EditableTextProps {
  textElement: TextElement;
  isSelected: boolean;
  isDrawingMode: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<TextElement>) => void;
}

function EditableText({
  textElement,
  isSelected,
  isDrawingMode,
  onSelect,
  onUpdate,
}: EditableTextProps) {
  const textRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);

  useEffect(() => {
    if (isSelected && transformerRef.current && textRef.current) {
      transformerRef.current.nodes([textRef.current]);
      transformerRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  const handleClick = (e: any) => {
    e.cancelBubble = true;
    onSelect();
  };

  const handleDragEnd = (e: any) => {
    onUpdate({
      x: e.target.x(),
      y: e.target.y(),
    });
  };

  const handleTransformEnd = () => {
    const node = textRef.current;
    if (node) {
      const scaleY = node.scaleY();

      // Reset scale
      node.scaleX(1);
      node.scaleY(1);

      onUpdate({
        x: node.x(),
        y: node.y(),
        fontSize: Math.max(10, textElement.fontSize * scaleY),
      });
    }
  };

  const handleDblClick = (e: any) => {
    e.cancelBubble = true;
    const textNode = textRef.current;
    if (!textNode) return;

    const stage = textNode.getStage();
    if (!stage) return;

    // Hide text node
    textNode.hide();

    // Get the stage container's position on screen
    const stageContainer = stage.container();
    const stageBox = stageContainer.getBoundingClientRect();

    // Get text position in stage coordinates
    const textPosition = textNode.absolutePosition();

    // Get the parent container (the one with zoom transform applied)
    const zoomContainer = stageContainer.parentElement;
    if (!zoomContainer) return;

    // Get the scrollable parent container (overflow-auto)
    const scrollContainer = zoomContainer.parentElement;
    const scrollLeft = scrollContainer?.scrollLeft || 0;
    const scrollTop = scrollContainer?.scrollTop || 0;

    // Get zoom transform from the parent div
    const transform = window.getComputedStyle(zoomContainer).transform;
    let zoom = 1;
    if (transform && transform !== "none") {
      const matrix = transform.match(/matrix\(([^)]+)\)/);
      if (matrix) {
        const values = matrix[1].split(",").map(parseFloat);
        zoom = values[0]; // First value is scaleX
      }
    }

    // Calculate actual position with zoom and scroll offset
    const scaledX = textPosition.x * zoom;
    const scaledY = textPosition.y * zoom;
    const scaledWidth = textNode.width() * zoom;
    const scaledFontSize = textElement.fontSize * zoom;

    // Create textarea
    const textarea = document.createElement("textarea");
    document.body.appendChild(textarea);

    textarea.value = textElement.text;
    textarea.style.position = "fixed"; // Use fixed positioning
    textarea.style.top = `${stageBox.top + scaledY}px`;
    textarea.style.left = `${stageBox.left + scaledX}px`;
    textarea.style.width = `${scaledWidth}px`;
    textarea.style.minHeight = `${scaledFontSize}px`;
    textarea.style.height = "auto";
    textarea.style.fontSize = `${scaledFontSize}px`;
    textarea.style.fontFamily = textElement.fontFamily;
    textarea.style.border = "2px solid #0080ff";
    textarea.style.padding = "2px";
    textarea.style.margin = "0px";
    textarea.style.overflow = "hidden";
    textarea.style.background = "rgba(255, 255, 255, 0.9)";
    textarea.style.outline = "none";
    textarea.style.resize = "none";
    textarea.style.lineHeight = textNode.lineHeight().toString();
    textarea.style.color = textElement.fill;
    textarea.style.transformOrigin = "top left";
    textarea.style.whiteSpace = "pre-wrap";
    textarea.style.overflowWrap = "break-word";
    textarea.style.zIndex = "9999";

    // Auto-resize textarea height as user types
    const adjustHeight = () => {
      textarea.style.height = "auto";
      textarea.style.height = textarea.scrollHeight + "px";
    };

    adjustHeight();
    textarea.addEventListener("input", adjustHeight);

    textarea.focus();

    const removeTextarea = () => {
      textarea.parentNode?.removeChild(textarea);
      textNode.show();
      onUpdate({ text: textarea.value });
    };

    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        removeTextarea();
      }
      if (e.key === "Escape") {
        removeTextarea();
      }
    });

    textarea.addEventListener("blur", removeTextarea);
  };

  // Parse font style for Konva
  const getFontStyle = () => {
    const style = textElement.fontStyle.toLowerCase();
    if (style.includes("bold") && style.includes("italic")) {
      return "bold italic";
    } else if (style.includes("bold")) {
      return "bold";
    } else if (style.includes("italic")) {
      return "italic";
    }
    return "normal";
  };

  // Don't render if not visible
  if (!textElement.visible) {
    return null;
  }

  return (
    <>
      <Text
        ref={textRef}
        text={textElement.text}
        x={textElement.x}
        y={textElement.y}
        fontSize={textElement.fontSize}
        fontFamily={textElement.fontFamily}
        fill={textElement.fill}
        fontStyle={getFontStyle()}
        draggable={!isDrawingMode}
        onClick={handleClick}
        onTap={handleClick}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransformEnd}
        onDblClick={handleDblClick}
        onDblTap={handleDblClick}
      />
      {isSelected && (
        <Transformer
          ref={transformerRef}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 20 || newBox.height < 20) {
              return oldBox;
            }
            return newBox;
          }}
        />
      )}
    </>
  );
}

export function TextRenderer({
  textElements,
  selectedTextId,
  isDrawingMode,
  onTextUpdate,
  onTextSelect,
}: TextRendererProps) {
  return (
    <>
      {textElements.map((textElement) => (
        <EditableText
          key={textElement.id}
          textElement={textElement}
          isSelected={textElement.id === selectedTextId}
          isDrawingMode={isDrawingMode}
          onSelect={() => onTextSelect(textElement.id)}
          onUpdate={(updates) => onTextUpdate(textElement.id, updates)}
        />
      ))}
    </>
  );
}
