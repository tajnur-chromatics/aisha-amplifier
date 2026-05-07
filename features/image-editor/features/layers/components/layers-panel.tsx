"use client";

import type { DragEndEvent } from "@dnd-kit/core";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Eye, EyeOff, GripVertical, ImageIcon, PencilLine, Square, Trash2, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SelectionType } from "@/features/image-editor/core/types";
import { useLayersFeature } from "@/features/image-editor/features/layers/hooks/use-layers-feature";

interface Layer {
  id: string;
  type: "text" | "shape" | "drawing" | "image";
  name: string;
  visible: boolean;
  zIndex: number;
}

interface SortableLayerItemProps {
  layer: Layer;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onRename?: (id: string, name: string) => void;
  onDelete?: (id: string) => void;
}

function SortableLayerItem({
  layer,
  isSelected,
  onSelect,
  onToggleVisibility,
  onRename,
  onDelete,
}: SortableLayerItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: layer.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const Icon =
    layer.type === "image" ? ImageIcon : layer.type === "text" ? Type : layer.type === "drawing" ? PencilLine : Square;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors ${
        isSelected ? "bg-muted" : ""
      }`}
      onClick={() => onSelect(layer.id)}
    >
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 flex-shrink-0"
        onClick={(e) => {
          e.stopPropagation();
          onToggleVisibility(layer.id);
        }}
      >
        {layer.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
      </Button>
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
        <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0" />
      </div>
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <Icon className="h-4 w-4 flex-shrink-0" />
        {layer.type === "text" && onRename ? (
          <input
            type="text"
            value={layer.name}
            onChange={(e) => {
              e.stopPropagation();
              onRename(layer.id, e.target.value);
            }}
            onClick={(e) => e.stopPropagation()}
            className="text-sm bg-transparent border-none outline-none truncate flex-1 min-w-0"
          />
        ) : (
          <span className="text-sm truncate">{layer.name}</span>
        )}
      </div>
      {layer.type !== "image" && onDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 flex-shrink-0"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(layer.id);
          }}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
}

export function LayersPanel() {
  const {
    layers,
    toggleVisibility,
    updateZIndex: _updateZIndex,
    renameLayer,
    deleteLayer: deleteLayerFromHook,
    reorderLayers: reorderLayersFromHook,
  } = useLayersFeature();

  // Simplified for Phase 1 - using available hook properties only
  const allLayers = layers;
  const selectedLayerId = null; // TODO Phase 2: get from EditorContext
  const selectLayer = (_id: string) => {}; // TODO Phase 2: implement selection
  const toggleLayerVisibility = (id: string) => {
    // Find the layer to get its type
    const layer = layers.find((l) => l.id === id);
    if (layer) {
      toggleVisibility(layer.type as SelectionType, id);
    }
  };
  const deleteLayer = (id: string) => {
    const layer = layers.find((l) => l.id === id);
    if (layer) {
      deleteLayerFromHook(layer.type as SelectionType, id);
    }
  };
  const reorderLayers = (activeId: string, overId: string) => {
    reorderLayersFromHook(activeId, overId);
  };
  const renameLayerWrapper = (id: string, name: string) => {
    // Find the layer to get its type
    const layer = layers.find((l) => l.id === id);
    if (layer) {
      renameLayer(layer.type as SelectionType, id, name);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return; // over can be null when dragging outside droppable areas
    if (active.id !== over.id) {
      reorderLayers(String(active.id), String(over.id));
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground mb-3">Elements on your canvas:</p>

      {/* All Layers - Sorted by zIndex descending (top to bottom) */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={[...allLayers].sort((a, b) => b.zIndex - a.zIndex).map((layer) => layer.id)}
          strategy={verticalListSortingStrategy}
        >
          {[...allLayers]
            .sort((a, b) => b.zIndex - a.zIndex)
            .map((layer) => (
              <SortableLayerItem
                key={layer.id}
                layer={layer}
                isSelected={selectedLayerId === layer.id}
                onSelect={selectLayer}
                onToggleVisibility={toggleLayerVisibility}
                onRename={layer.type !== "image" ? renameLayerWrapper : undefined}
                onDelete={layer.type !== "image" ? deleteLayer : undefined}
              />
            ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
