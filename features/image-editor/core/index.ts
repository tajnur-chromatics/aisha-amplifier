/**
 * Image Editor Core - Barrel Export
 */

// Context
export { EditorProvider, useEditor } from "./editor-context";

// Types
export type * from "./types";

// Registry
export {
  registerPlugin,
  unregisterPlugin,
  getPlugin,
  getAllPlugins,
  hasPlugin,
  getActivePlugin,
  setActivePlugin,
  clearPlugins,
  getPluginCount,
  registerPlugins,
  getRegistryState,
  logRegisteredPlugins,
} from "./feature-registry";

// Hooks
export { useSelection, useHistory, useCanvas } from "./hooks";
