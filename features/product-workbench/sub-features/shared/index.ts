// Shared primitives consumed by all workbench sub-features

// Components
export { FieldLabel } from "./components/field-label";
export { ImageDropSlot } from "./components/image-drop-slot";
export { SectionLabel } from "./components/section-label";
export { WorkbenchAssetPicker } from "./components/workbench-asset-picker";
export { WorkbenchJobShell } from "./components/workbench-job-shell";
export { WorkbenchPanelToggle } from "./components/workbench-panel-toggle";

// Hooks
export { useControlsPanelOpen } from "./hooks/use-controls-panel-open";
export { useSidebarCollapsedOnMount } from "./hooks/use-sidebar-collapsed-on-mount";

// Types
export type { PickerMediaType, PickerTarget, SlotAsset } from "./types/workbench-slot.types";
