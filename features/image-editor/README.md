# Image Editor

Advanced image editing interface built with Konva/react-konva and a plugin-based architecture. Supports text, shapes, freehand drawing, image layers, and undo/redo history. Each editing tool is a self-contained plugin registered through a central feature registry.

## Key Files

### Core
- `core/types.ts` -- Shared type definitions: element types (`TextElement`, `ShapeElement`, `DrawingElement`, `ImageElement`, `LayerItem`), state types (`CanvasState`, `EditorState`), plugin system types (`EditorPlugin`, `PluginRegistry`), selection types, and editor context interface
- `core/feature-registry.ts` -- Plugin registration and management: `registerPlugin`, `unregisterPlugin`, `setActivePlugin`, `getAllPlugins`, lifecycle hooks (onMount, onUnmount, onActivate, onDeactivate)
- `core/editor-context.tsx` -- React Context providing editor state and actions to all plugins
- `core/hooks/use-canvas.ts` -- Canvas state management (dimensions, background, zoom, element CRUD)
- `core/hooks/use-history.ts` -- Undo/redo history stack management
- `core/hooks/use-selection.ts` -- Element selection state (type + ID)

### Canvas Renderers
- `canvas/renderers/image-renderer.tsx` -- Renders image elements on the Konva canvas
- `canvas/renderers/text-renderer.tsx` -- Renders text elements on the Konva canvas
- `canvas/renderers/shape-renderer.tsx` -- Renders shape elements on the Konva canvas
- `canvas/renderers/drawing-renderer.tsx` -- Renders freehand drawing elements on the Konva canvas

### Components
- `components/image-editor-container.tsx` -- Top-level container wrapping context providers
- `components/image-editor-presentation.tsx` -- Main editor presentation component
- `components/konva-canvas.tsx` -- Konva Stage and Layer setup

### Feature Plugins
- `features/text/` -- Text tool plugin: add/edit text, font properties, hook (`use-text-feature`), font loader utility
- `features/shapes/` -- Shape tool plugin: rectangles, circles, stars, triangles, arrows, polygons, shadow properties
- `features/drawing/` -- Drawing tool plugin: freehand brush with stroke/opacity controls
- `features/image/` -- Image tool plugin: upload, position, resize, rotate, flip, filters (brightness, contrast, blur, grayscale)
- `features/layers/` -- Layers panel plugin: visibility toggle, z-index reordering, layer renaming

### Layout
- `layout/editor-layout.tsx` -- Overall editor layout structure
- `layout/sidebar.tsx` -- Left sidebar with tool buttons
- `layout/topbar.tsx` -- Top toolbar with undo/redo, zoom, and export controls
- `layout/right-pane.tsx` -- Right panel showing properties for the active plugin/selection

## Usage

Opened from the content creation flow when a user wants to edit an image. The editor initializes the plugin registry, mounts all feature plugins, and renders the Konva canvas. Users select tools from the sidebar, edit elements on the canvas, adjust properties in the right pane, and export the final image.
