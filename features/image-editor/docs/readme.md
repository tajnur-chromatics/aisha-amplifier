# Image Editor - Developer Documentation

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Core Concepts](#core-concepts)
- [Feature Plugin System](#feature-plugin-system)
- [Data Flow](#data-flow)
- [Adding New Features](#adding-new-features)
- [Component Reference](#component-reference)
- [Common Patterns](#common-patterns)
- [Troubleshooting](#troubleshooting)

---

## Overview

The Image Editor is a modular, plugin-based canvas editor built with React, Konva, and TypeScript. It allows users to add text, shapes, drawings, and manage layers on top of a base image.

### Key Features

- ✅ **Text Elements** - Add, edit, style text with multiple fonts
- ✅ **Shapes** - 11 shape types (rectangle, circle, star, arrows, etc.)
- ✅ **Drawing** - Freehand drawing with customizable stroke
- ✅ **Layers** - Drag-and-drop layer reordering and visibility control
- ✅ **Undo/Redo** - Full history management
- ✅ **Export** - Save as PNG/JPG with quality control

### Tech Stack

- **React** - UI framework
- **Konva** - HTML5 canvas library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **dnd-kit** - Drag and drop for layers

---

## Architecture

### Folder Structure

```
features/image-editor/
│
├── core/                          # Core state management
│   ├── EditorContext.tsx          # Central state with reducer
│   ├── types.ts                   # All TypeScript types
│   ├── FeatureRegistry.ts         # Plugin registration system
│   ├── hooks/                     # Core hooks
│   │   ├── useSelection.ts        # Element selection logic
│   │   ├── useHistory.ts          # Undo/redo implementation
│   │   └── useCanvas.ts           # Canvas utilities
│   └── index.ts                   # Barrel exports
│
├── layout/                        # Layout components
│   ├── Topbar.tsx                 # Top toolbar (undo, zoom, export)
│   ├── Sidebar.tsx                # Left tool sidebar
│   ├── RightPane.tsx              # Right properties panel
│   ├── EditorLayout.tsx           # Main layout composition
│   └── index.ts
│
├── features/                      # Feature plugins
│   ├── text/                      # Text feature
│   │   ├── hooks/
│   │   │   └── useTextFeature.ts  # Text business logic
│   │   ├── components/
│   │   │   ├── TextToolButton.tsx # Sidebar tool button
│   │   │   └── TextProperties.tsx # Properties panel
│   │   └── index.ts
│   │
│   ├── shapes/                    # Shape feature
│   │   ├── hooks/useShapeFeature.ts
│   │   ├── components/
│   │   │   ├── ShapeToolButton.tsx
│   │   │   └── ShapeProperties.tsx
│   │   └── index.ts
│   │
│   ├── drawing/                   # Drawing feature
│   │   ├── hooks/useDrawingFeature.ts
│   │   ├── components/
│   │   │   ├── DrawingToolButton.tsx
│   │   │   └── DrawingProperties.tsx
│   │   └── index.ts
│   │
│   ├── image/                     # Image feature
│   │   ├── hooks/useImageFeature.ts
│   │   ├── components/
│   │   │   ├── ImageToolButton.tsx
│   │   │   └── ImageProperties.tsx
│   │   └── index.ts
│   │
│   └── layers/                    # Layers feature
│       ├── hooks/useLayersFeature.ts
│       ├── components/
│       │   └── LayersPanel.tsx
│       └── index.ts
│
├── canvas/                        # Canvas renderers
│   └── renderers/
│       ├── TextRenderer.tsx       # Renders text elements
│       ├── ShapeRenderer.tsx      # Renders shape elements
│       ├── DrawingRenderer.tsx    # Renders drawing strokes
│       └── ImageRenderer.tsx      # Renders base image
│
├── components/                    # Main components
│   ├── image-editor-container.tsx # Root with EditorProvider
│   ├── image-editor-presentation.tsx # Main UI
│   └── konva-canvas.tsx           # Canvas stage
│
└── docs/                          # Documentation
    └── readme.md                  # This file
```

---

## Core Concepts

### 1. EditorContext (State Management)

The `EditorContext` is the single source of truth for all editor state.

**Location**: `core/EditorContext.tsx`

```typescript
interface EditorState {
  elements: {
    texts: TextElement[];
    shapes: ShapeElement[];
    drawings: DrawingElement[];
    image: ImageState;
  };
  selection: {
    type: "text" | "shape" | "drawing" | "image" | null;
    id: string | null;
  };
  history: {
    past: EditorState[];
    future: EditorState[];
  };
  canvas: {
    width: number;
    height: number;
    backgroundColor: string;
    zoom: number;
  };
  counters: {
    text: number;
    shape: number;
    drawing: number;
  };
}
```

**Actions Available**:
- `addText`, `updateText`, `deleteText`
- `addShape`, `updateShape`, `deleteShape`
- `addDrawing`, `updateDrawing`, `deleteDrawing`
- `setImageVisible`, `updateImagePosition`
- `setSelection`
- `undo`, `redo`, `saveState`
- `setZoom`, `setBackgroundColor`

### 2. Feature Hooks Pattern

Each feature has a custom hook that connects to EditorContext:

```typescript
// features/text/hooks/useTextFeature.ts
export function useTextFeature() {
  const { elements, selection, actions } = useEditor();

  const selectedText =
    selection.type === "text" && selection.id
      ? elements.texts.find((t) => t.id === selection.id)
      : null;

  const addText = (type: "header" | "subheader" | "body") => {
    // Business logic here
    actions.addText(newText);
    actions.saveState(); // Save for undo
  };

  return {
    textElements: elements.texts,
    selectedText,
    addText,
    updateText: actions.updateText,
    deleteText: actions.deleteText,
  };
}
```

### 3. Plugin Components

Each feature has two types of components:

**Tool Button** (Sidebar):
```typescript
// features/text/components/TextToolButton.tsx
export function TextToolButton() {
  const { addText } = useTextFeature();

  return (
    <Button onClick={() => addText("header")}>
      <Type /> Text
    </Button>
  );
}
```

**Properties Panel** (Right pane):
```typescript
// features/text/components/TextProperties.tsx
export function TextProperties() {
  const { selectedText, updateText } = useTextFeature();

  if (!selectedText) return null;

  return (
    <div>
      <input
        value={selectedText.fontSize}
        onChange={(e) => updateText(selectedText.id, {
          fontSize: Number(e.target.value)
        })}
      />
    </div>
  );
}
```

### 4. Canvas Renderers

Renderers are pure components that display elements on the Konva canvas:

```typescript
// canvas/renderers/TextRenderer.tsx
export function TextRenderer({
  textElements,
  selectedTextId,
  isDrawingMode,
  onTextSelect,
  onTextUpdate,
}: TextRendererProps) {
  return (
    <>
      {textElements.map((text) => (
        <EditableText
          key={text.id}
          textElement={text}
          isSelected={text.id === selectedTextId}
          isDrawingMode={isDrawingMode}
          onSelect={() => onTextSelect(text.id)}
          onUpdate={(updates) => onTextUpdate(text.id, updates)}
        />
      ))}
    </>
  );
}
```

---

## Feature Plugin System

### How Plugins Work

1. **Self-Contained**: Each feature lives in its own folder with hooks, components, and types
2. **Context-Connected**: All features connect to `EditorContext` via custom hooks
3. **Independent**: Features don't depend on each other
4. **Composable**: Main app imports and uses feature components

### Current Plugins

| Plugin | Tool Button | Properties Panel | Renderer | Hook |
|--------|-------------|------------------|----------|------|
| Text | `TextToolButton` | `TextProperties` | `TextRenderer` | `useTextFeature` |
| Shapes | `ShapeToolButton` | `ShapeProperties` | `ShapeRenderer` | `useShapeFeature` |
| Drawing | `DrawingToolButton` | `DrawingProperties` | `DrawingRenderer` | `useDrawingFeature` |
| Image | `ImageToolButton` | `ImageProperties` | `ImageRenderer` | `useImageFeature` |
| Layers | - | `LayersPanel` | - | `useLayersFeature` |

---

## Data Flow

### Adding a New Element

```
1. User clicks tool button
   ↓
2. Tool button calls feature hook method (e.g., addText())
   ↓
3. Hook dispatches action to EditorContext
   ↓
4. Reducer updates state immutably
   ↓
5. All subscribers re-render with new state
   ↓
6. Canvas renderer receives updated elements array
   ↓
7. Konva renders new element on canvas
```

### Updating an Element

```
1. User edits property in properties panel
   ↓
2. Properties component calls updateElement()
   ↓
3. Hook dispatches update action with element ID and changes
   ↓
4. Reducer finds element by ID and merges updates
   ↓
5. Canvas re-renders with updated element
```

### Selection Flow

```
1. User clicks element on canvas
   ↓
2. Canvas renderer calls onElementSelect(id)
   ↓
3. Selection action updates EditorContext
   ↓
4. Properties panel shows selected element's properties
   ↓
5. Canvas renderer highlights selected element
```

### Undo/Redo Flow

```
1. User makes change (add, update, delete)
   ↓
2. Hook calls actions.saveState() after change
   ↓
3. Current state pushed to history.past[]
   ↓
4. User clicks Undo
   ↓
5. Current state moved to history.future[]
   ↓
6. Last state from history.past[] becomes current
   ↓
7. All features re-render with restored state
```

---

## Adding New Features

### Step-by-Step Guide

#### 1. Define Types

Add types to `core/types.ts`:

```typescript
export interface MyFeatureElement {
  id: string;
  type: "myfeature";
  x: number;
  y: number;
  visible: boolean;
  zIndex: number;
  // ... custom properties
}
```

#### 2. Update EditorState

In `core/EditorContext.tsx`, add to state:

```typescript
interface EditorState {
  elements: {
    // ... existing
    myfeatures: MyFeatureElement[];
  };
  counters: {
    // ... existing
    myfeature: number;
  };
}
```

#### 3. Add Reducer Actions

In `core/EditorContext.tsx`:

```typescript
type EditorAction =
  | { type: "ADD_MYFEATURE"; payload: MyFeatureElement }
  | { type: "UPDATE_MYFEATURE"; payload: { id: string; updates: Partial<MyFeatureElement> } }
  | { type: "DELETE_MYFEATURE"; payload: string }
  // ... existing actions

function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "ADD_MYFEATURE":
      return {
        ...state,
        elements: {
          ...state.elements,
          myfeatures: [...state.elements.myfeatures, action.payload],
        },
        counters: {
          ...state.counters,
          myfeature: state.counters.myfeature + 1,
        },
      };
    // ... other cases
  }
}
```

#### 4. Create Feature Hook

Create `features/myfeature/hooks/useMyFeature.ts`:

```typescript
import { useEditor } from "../../../core/EditorContext";
import type { MyFeatureElement } from "../../../core/types";

export function useMyFeature() {
  const { elements, selection, counters, actions } = useEditor();

  const selectedMyFeature =
    selection.type === "myfeature" && selection.id
      ? elements.myfeatures.find((m) => m.id === selection.id)
      : null;

  const addMyFeature = () => {
    const newElement: MyFeatureElement = {
      id: `myfeature-${counters.myfeature + 1}`,
      type: "myfeature",
      x: 100,
      y: 100,
      visible: true,
      zIndex: getNextZIndex(elements),
      // ... custom defaults
    };

    actions.dispatch({ type: "ADD_MYFEATURE", payload: newElement });
    actions.saveState();
  };

  const updateMyFeature = (id: string, updates: Partial<MyFeatureElement>) => {
    actions.dispatch({ type: "UPDATE_MYFEATURE", payload: { id, updates } });
  };

  const deleteMyFeature = (id: string) => {
    actions.dispatch({ type: "DELETE_MYFEATURE", payload: id });
    actions.saveState();
  };

  return {
    myfeatureElements: elements.myfeatures,
    selectedMyFeature,
    addMyFeature,
    updateMyFeature,
    deleteMyFeature,
  };
}
```

#### 5. Create Tool Button Component

Create `features/myfeature/components/MyFeatureToolButton.tsx`:

```typescript
"use client";

import { Button } from "@/components/ui/button";
import { MyIcon } from "lucide-react";
import { useMyFeature } from "../hooks/useMyFeature";

export function MyFeatureToolButton() {
  const { addMyFeature } = useMyFeature();

  return (
    <Button
      variant="ghost"
      size="icon"
      className="w-14 h-14 flex flex-col gap-1"
      onClick={addMyFeature}
    >
      <MyIcon className="h-5 w-5" />
      <span className="text-xs">MyFeature</span>
    </Button>
  );
}
```

#### 6. Create Properties Panel Component

Create `features/myfeature/components/MyFeatureProperties.tsx`:

```typescript
"use client";

import { Separator } from "@/components/ui/separator";
import { useMyFeature } from "../hooks/useMyFeature";

export function MyFeatureProperties() {
  const { selectedMyFeature, updateMyFeature } = useMyFeature();

  if (!selectedMyFeature) return null;

  return (
    <>
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          Selected Element
        </label>
        <p className="text-sm">My Feature</p>
      </div>

      <Separator />

      {/* Add your property controls here */}
    </>
  );
}
```

#### 7. Create Canvas Renderer

Create `canvas/renderers/MyFeatureRenderer.tsx`:

```typescript
"use client";

import { Rect, Transformer } from "react-konva"; // Use appropriate Konva shapes
import { useRef, useEffect } from "react";

interface MyFeatureElement {
  // ... type definition
}

interface MyFeatureRendererProps {
  myfeatureElements: MyFeatureElement[];
  selectedMyFeatureId: string | null;
  isDrawingMode: boolean;
  onMyFeatureSelect: (id: string) => void;
  onMyFeatureUpdate: (id: string, updates: Partial<MyFeatureElement>) => void;
}

export function MyFeatureRenderer({
  myfeatureElements,
  selectedMyFeatureId,
  isDrawingMode,
  onMyFeatureSelect,
  onMyFeatureUpdate,
}: MyFeatureRendererProps) {
  return (
    <>
      {myfeatureElements.map((element) => (
        <EditableMyFeature
          key={element.id}
          element={element}
          isSelected={element.id === selectedMyFeatureId}
          isDrawingMode={isDrawingMode}
          onSelect={() => onMyFeatureSelect(element.id)}
          onUpdate={(updates) => onMyFeatureUpdate(element.id, updates)}
        />
      ))}
    </>
  );
}

function EditableMyFeature({ element, isSelected, isDrawingMode, onSelect, onUpdate }) {
  const shapeRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);

  useEffect(() => {
    if (isSelected && transformerRef.current && shapeRef.current) {
      transformerRef.current.nodes([shapeRef.current]);
      transformerRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  if (!element.visible) return null;

  return (
    <>
      <Rect
        ref={shapeRef}
        x={element.x}
        y={element.y}
        // ... other Konva props
        draggable={!isDrawingMode}
        onClick={(e) => {
          e.cancelBubble = true;
          onSelect();
        }}
        onDragEnd={(e) => {
          onUpdate({
            x: e.target.x(),
            y: e.target.y(),
          });
        }}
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
```

#### 8. Export from Feature Module

Create `features/myfeature/index.ts`:

```typescript
export { useMyFeature } from "./hooks/useMyFeature";
export { MyFeatureToolButton } from "./components/MyFeatureToolButton";
export { MyFeatureProperties } from "./components/MyFeatureProperties";
```

#### 9. Integrate into Main App

In `components/image-editor-presentation.tsx`:

```typescript
// Import
import { MyFeatureToolButton, MyFeatureProperties } from "../features/myfeature";

// Add to sidebar (around line 800)
<Sidebar>
  {/* ... existing buttons */}
  <MyFeatureToolButton />
</Sidebar>

// Add to properties panel (around line 860)
<RightPane title="Properties">
  {/* ... existing properties */}
  {selectedType === "myfeature" && <MyFeatureProperties />}
</RightPane>
```

In `components/konva-canvas.tsx`:

```typescript
// Import renderer
import { MyFeatureRenderer } from "../canvas/renderers/MyFeatureRenderer";

// Add props
interface KonvaCanvasProps {
  // ... existing props
  myfeatureElements: MyFeatureElement[];
  selectedMyFeatureId: string | null;
  onMyFeatureSelect: (id: string | null) => void;
  onMyFeatureUpdate: (id: string, updates: Partial<MyFeatureElement>) => void;
}

// In rendering section (around line 833)
myfeatureElements.forEach((element) => {
  renderItems.push({
    zIndex: element.zIndex,
    element: (
      <MyFeatureRenderer
        key={element.id}
        myfeatureElements={[element]}
        selectedMyFeatureId={element.id === selectedMyFeatureId ? element.id : null}
        isDrawingMode={isDrawingMode}
        onMyFeatureSelect={onMyFeatureSelect}
        onMyFeatureUpdate={onMyFeatureUpdate}
      />
    ),
  });
});
```

#### 10. Update Layers Panel

In `features/layers/hooks/useLayersFeature.ts`, add myfeature elements to the unified layers array.

---

## Component Reference

### Core Components

#### EditorProvider
**Location**: `core/EditorContext.tsx`
**Purpose**: Wraps the entire editor and provides state context
**Usage**:
```typescript
<EditorProvider>
  <ImageEditorPresentation />
</EditorProvider>
```

#### useEditor Hook
**Location**: `core/EditorContext.tsx`
**Purpose**: Access editor state and actions
**Returns**:
```typescript
{
  elements: { texts, shapes, drawings, image },
  selection: { type, id },
  canvas: { width, height, zoom, backgroundColor },
  history: { canUndo, canRedo },
  counters: { text, shape, drawing },
  actions: { addText, updateText, ... }
}
```

### Layout Components

#### Topbar
**Location**: `layout/Topbar.tsx`
**Props**:
```typescript
{
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSave: () => void;
  onExport: () => void;
}
```

#### Sidebar
**Location**: `layout/Sidebar.tsx`
**Props**:
```typescript
{
  children: React.ReactNode; // Tool buttons
}
```

#### RightPane
**Location**: `layout/RightPane.tsx`
**Props**:
```typescript
{
  title: string;
  children: React.ReactNode; // Properties or layers panel
}
```

### Feature Components

All feature components follow the same pattern. See individual feature folders for specific props and usage.

---

## Common Patterns

### Pattern 1: Adding an Element

```typescript
const { addElement, counters } = useMyFeature();

const handleAdd = () => {
  const newElement = {
    id: `element-${counters.myfeature + 1}`,
    type: "myfeature",
    x: 100,
    y: 100,
    visible: true,
    zIndex: getNextZIndex(elements),
    // ... custom properties
  };

  addElement(newElement);
};
```

### Pattern 2: Updating Properties

```typescript
const { selectedElement, updateElement } = useMyFeature();

<input
  value={selectedElement?.someProperty}
  onChange={(e) =>
    updateElement(selectedElement.id, {
      someProperty: e.target.value
    })
  }
/>
```

### Pattern 3: Selection Management

```typescript
// In renderer
onClick={(e) => {
  e.cancelBubble = true; // Prevent stage deselection
  onElementSelect(element.id);
}}

// In hook
const selectElement = (id: string | null) => {
  actions.setSelection("myfeature", id);
};
```

### Pattern 4: Undo/Redo Support

```typescript
const addElement = () => {
  // 1. Make the change
  actions.dispatch({ type: "ADD_ELEMENT", payload: newElement });

  // 2. Save state for undo
  actions.saveState();
};
```

### Pattern 5: Z-Index Management

```typescript
const getNextZIndex = (elements: EditorState["elements"]) => {
  const allElements = [
    ...elements.texts,
    ...elements.shapes,
    ...elements.drawings,
  ];

  if (allElements.length === 0) return 1;

  return Math.max(...allElements.map(el => el.zIndex)) + 1;
};
```

---

## Troubleshooting

### Issue: Element not rendering on canvas

**Possible Causes**:
1. Element's `visible` property is `false`
2. Element's `zIndex` is behind image or background
3. Renderer not imported in `konva-canvas.tsx`
4. Element array empty or undefined

**Solution**:
```typescript
// Check element state
console.log("Elements:", elements.myfeatures);

// Check renderer is included
{myfeatureElements.forEach((element) => {
  renderItems.push({
    zIndex: element.zIndex,
    element: <MyFeatureRenderer key={element.id} ... />
  });
})}
```

### Issue: Properties panel not showing

**Possible Causes**:
1. Element not selected (`selectedElement === null`)
2. Selection type mismatch
3. Component not returning null check properly

**Solution**:
```typescript
export function MyFeatureProperties() {
  const { selectedMyFeature } = useMyFeature();

  // Add debug log
  console.log("Selected:", selectedMyFeature);

  if (!selectedMyFeature) return null;

  return <div>...</div>;
}
```

### Issue: Undo/Redo not working

**Possible Causes**:
1. Forgot to call `actions.saveState()` after changes
2. State not immutably updated in reducer

**Solution**:
```typescript
// Always save state after mutations
const addElement = () => {
  actions.dispatch({ type: "ADD", payload: newElement });
  actions.saveState(); // ← Don't forget this!
};

// Ensure immutable updates in reducer
case "UPDATE_ELEMENT":
  return {
    ...state, // ← Create new object
    elements: {
      ...state.elements, // ← Create new object
      myfeatures: state.elements.myfeatures.map(el =>
        el.id === action.payload.id
          ? { ...el, ...action.payload.updates } // ← Create new object
          : el
      ),
    },
  };
```

### Issue: TypeScript errors in reducer

**Possible Causes**:
1. Action type not added to `EditorAction` union
2. Payload type mismatch

**Solution**:
```typescript
// 1. Add to action union
type EditorAction =
  | { type: "ADD_MYFEATURE"; payload: MyFeatureElement }
  | { type: "UPDATE_MYFEATURE"; payload: { id: string; updates: Partial<MyFeatureElement> } }
  // ... existing actions

// 2. Handle in reducer
function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "ADD_MYFEATURE":
      // TypeScript now knows payload is MyFeatureElement
      return { ... };
  }
}
```

### Issue: Canvas not updating after state change

**Possible Causes**:
1. Not calling Konva's `batchDraw()` when needed
2. Using mutable state updates

**Solution**:
```typescript
// For transformer updates
useEffect(() => {
  if (isSelected && transformerRef.current && shapeRef.current) {
    transformerRef.current.nodes([shapeRef.current]);
    transformerRef.current.getLayer().batchDraw(); // ← Force redraw
  }
}, [isSelected]);

// Always return new objects from reducer
return {
  ...state, // NEW object
  elements: {
    ...state.elements, // NEW object
    myfeatures: [...state.elements.myfeatures, newElement], // NEW array
  },
};
```

---

## Performance Tips

### 1. Memoize Expensive Computations

```typescript
const sortedLayers = useMemo(() => {
  return [...allElements].sort((a, b) => b.zIndex - a.zIndex);
}, [allElements]);
```

### 2. Use React.memo for Pure Components

```typescript
export const MyFeatureRenderer = React.memo(({ element, ... }) => {
  // Component only re-renders if props change
});
```

### 3. Debounce Frequent Updates

```typescript
import { debounce } from "lodash";

const debouncedUpdate = useMemo(
  () => debounce((id, updates) => {
    updateElement(id, updates);
  }, 100),
  [updateElement]
);
```

### 4. Optimize Canvas Rendering

```typescript
// Only render visible elements
if (!element.visible) return null;

// Use hitStrokeWidth for better click detection
<Line
  points={element.points}
  hitStrokeWidth={Math.max(element.strokeWidth, 10)}
/>
```

---

## Testing Guidelines

### Unit Testing Hooks

```typescript
import { renderHook, act } from "@testing-library/react";
import { useTextFeature } from "./useTextFeature";
import { EditorProvider } from "../../../core/EditorContext";

describe("useTextFeature", () => {
  it("should add text element", () => {
    const wrapper = ({ children }) => (
      <EditorProvider>{children}</EditorProvider>
    );

    const { result } = renderHook(() => useTextFeature(), { wrapper });

    act(() => {
      result.current.addText("header");
    });

    expect(result.current.textElements).toHaveLength(1);
    expect(result.current.textElements[0].type).toBe("text");
  });
});
```

### Integration Testing Components

```typescript
import { render, screen, fireEvent } from "@testing-library/react";
import { TextToolButton } from "./TextToolButton";
import { EditorProvider } from "../../../core/EditorContext";

describe("TextToolButton", () => {
  it("should add text when clicked", () => {
    render(
      <EditorProvider>
        <TextToolButton />
      </EditorProvider>
    );

    const button = screen.getByRole("button", { name: /text/i });
    fireEvent.click(button);

    // Assert text was added
  });
});
```

---

## Best Practices

### ✅ DO:
- Keep feature logic in hooks, not components
- Use TypeScript types for all data
- Save state after mutations for undo support
- Return immutable state from reducers
- Use semantic element IDs (`text-1`, `shape-2`)
- Memoize expensive computations
- Add JSDoc comments to public APIs

### ❌ DON'T:
- Mutate state directly
- Put business logic in components
- Forget `e.cancelBubble = true` in canvas click handlers
- Mix feature logic between modules
- Use inline styles (use Tailwind classes)
- Create circular dependencies between features

---

## FAQ

**Q: How do I add a new shape type?**
A: Add the shape type to the `ShapeType` union in `core/types.ts`, then add rendering logic in `ShapeRenderer.tsx`.

**Q: Can features communicate with each other?**
A: Features should not directly communicate. They should only interact with `EditorContext`. If you need cross-feature logic, add it to the context or create a shared utility.

**Q: How do I persist the editor state?**
A: Export the entire `EditorState` as JSON and save to localStorage or backend. To restore, initialize `EditorProvider` with the saved state.

**Q: Why use a reducer instead of multiple useState?**
A: Reducer ensures:
- Centralized state logic
- Easier undo/redo implementation
- Predictable state updates
- Better testability

**Q: How do I debug state changes?**
A: Add Redux DevTools support or use `console.log` in the reducer to trace all actions.

---

## Resources

- [Konva Documentation](https://konvajs.org/docs/)
- [React Konva](https://konvajs.org/docs/react/)
- [dnd-kit Documentation](https://docs.dndkit.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

---

## Contributing

When adding new features or fixing bugs:

1. Follow the plugin architecture pattern
2. Add TypeScript types
3. Write JSDoc comments
4. Test in isolation and integration
5. Update this documentation
6. Ensure undo/redo works
7. Check accessibility

---

**Last Updated**: November 2025
**Version**: 2.0 (Post-Refactoring)
**Maintainer**: Development Team
