export const ROLES = {
  Admin: "Admin",
  User: "User",
  SuperAdmin: "superadmin",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
