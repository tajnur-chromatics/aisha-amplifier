import type { Role } from "./roles";

// Define standard actions within the application
export const ACTIONS = {
  // General Actions
  VIEW_PAGE: "view:page",
  ACCESS_FEATURE: "access:feature",

  // Resource specific actions (examples)
  VIEW_DASHBOARD: "view:dashboard",
  VIEW_CAMPAIGN: "view:campaign",
  EDIT_CAMPAIGN: "edit:campaign",
  CREATE_CAMPAIGN: "create:campaign",
  DELETE_CAMPAIGN: "delete:campaign",
  VIEW_ADVERTISEMENT: "view:advertisement",
  ACCESS_PREMIUM_ANALYTICS: "access:premium_analytics",
} as const;

export type Action = (typeof ACTIONS)[keyof typeof ACTIONS];

// Define a structure for resource attributes
// This is flexible and depends on what you're protecting
export interface ResourceAttributes {
  resourceType: string; // e.g., 'campaign', 'dashboard', 'advertisement', 'feature'
  targetGroups?: string[]; // Example: Groups targeted by an ad
  featureName?: string; // Example: Name of a specific feature being accessed
  requiredRoles?: Role[]; // Can be used for simple role checks within ABAC
}
