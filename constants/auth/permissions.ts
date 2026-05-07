// Define all available permissions as a const object
export const PERMISSIONS = {
  // Manager Dashboard permissions
  READ_MANAGER_DASHBOARD: "read:managerDashboard",
} as const;

// Extract all permission values using TypeScript inference
export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

// Helper to create permission sets more easily
export const createPermissionSet = (...permissions: Permission[]) =>
  permissions;
