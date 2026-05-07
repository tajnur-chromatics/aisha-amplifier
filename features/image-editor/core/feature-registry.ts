/**
 * Image Editor - Feature Registry
 * Plugin registration and management system
 */

import type { EditorPlugin, PluginRegistry } from "./types";

// ============================================================================
// Registry State
// ============================================================================

const registry: PluginRegistry = {
  plugins: new Map<string, EditorPlugin>(),
  activePluginId: null,
};

// ============================================================================
// Registry Functions
// ============================================================================

/**
 * Register a new plugin
 */
export function registerPlugin(plugin: EditorPlugin): void {
  if (registry.plugins.has(plugin.id)) {
    console.warn(
      `[FeatureRegistry] Plugin with id "${plugin.id}" is already registered. Overwriting.`
    );
  }

  registry.plugins.set(plugin.id, plugin);

  // Call onMount lifecycle if provided
  if (plugin.onMount) {
    plugin.onMount();
  }
}

/**
 * Unregister a plugin
 */
export function unregisterPlugin(pluginId: string): void {
  const plugin = registry.plugins.get(pluginId);

  if (!plugin) {
    console.warn(
      `[FeatureRegistry] Cannot unregister plugin "${pluginId}": not found.`
    );
    return;
  }

  // Call onUnmount lifecycle if provided
  if (plugin.onUnmount) {
    plugin.onUnmount();
  }

  registry.plugins.delete(pluginId);

  // Clear active plugin if this was the active one
  if (registry.activePluginId === pluginId) {
    registry.activePluginId = null;
  }
}

/**
 * Get a specific plugin by ID
 */
export function getPlugin(pluginId: string): EditorPlugin | undefined {
  return registry.plugins.get(pluginId);
}

/**
 * Get all registered plugins
 */
export function getAllPlugins(): EditorPlugin[] {
  return Array.from(registry.plugins.values());
}

/**
 * Check if a plugin is registered
 */
export function hasPlugin(pluginId: string): boolean {
  return registry.plugins.has(pluginId);
}

/**
 * Get the currently active plugin
 */
export function getActivePlugin(): EditorPlugin | null {
  if (!registry.activePluginId) return null;
  return registry.plugins.get(registry.activePluginId) || null;
}

/**
 * Set the active plugin
 */
export function setActivePlugin(pluginId: string | null): void {
  // Deactivate current plugin
  if (registry.activePluginId) {
    const currentPlugin = registry.plugins.get(registry.activePluginId);
    if (currentPlugin?.onDeactivate) {
      currentPlugin.onDeactivate();
    }
  }

  // Set new active plugin
  registry.activePluginId = pluginId;

  // Activate new plugin
  if (pluginId) {
    const newPlugin = registry.plugins.get(pluginId);
    if (!newPlugin) {
      console.warn(
        `[FeatureRegistry] Cannot activate plugin "${pluginId}": not found.`
      );
      registry.activePluginId = null;
      return;
    }

    if (newPlugin.onActivate) {
      newPlugin.onActivate();
    }
  }
}

/**
 * Clear all plugins (useful for cleanup)
 */
export function clearPlugins(): void {
  // Call onUnmount for all plugins
  registry.plugins.forEach((plugin) => {
    if (plugin.onUnmount) {
      plugin.onUnmount();
    }
  });

  registry.plugins.clear();
  registry.activePluginId = null;
}

/**
 * Get plugin count
 */
export function getPluginCount(): number {
  return registry.plugins.size;
}

/**
 * Batch register multiple plugins
 */
export function registerPlugins(plugins: EditorPlugin[]): void {
  plugins.forEach((plugin) => registerPlugin(plugin));
}

// ============================================================================
// Debug Helpers
// ============================================================================

/**
 * Get registry state (for debugging)
 */
export function getRegistryState(): {
  pluginIds: string[];
  activePluginId: string | null;
  pluginCount: number;
} {
  return {
    pluginIds: Array.from(registry.plugins.keys()),
    activePluginId: registry.activePluginId,
    pluginCount: registry.plugins.size,
  };
}

/**
 * Log all registered plugins (for debugging)
 */
export function logRegisteredPlugins(): void {
  console.group("[FeatureRegistry] Registered Plugins");
  console.log("Total plugins:", registry.plugins.size);
  console.log("Active plugin:", registry.activePluginId);
  console.table(
    Array.from(registry.plugins.values()).map((plugin) => ({
      id: plugin.id,
      name: plugin.name,
      hasToolbarButton: !!plugin.toolbarButton,
      hasPropertiesPanel: !!plugin.propertiesPanel,
      hasCanvasRenderer: !!plugin.canvasRenderer,
    }))
  );
  console.groupEnd();
}
