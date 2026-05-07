export const BRAND_LIST_TABS = [
  { label: "All Brands", filter: null },
  { label: "Running", filter: "running" },
  { label: "Needs attention", filter: "needs_attention" },
  { label: "Approvals Pending", filter: "approvals_pending" },
  { label: "Issue", filter: "issue" },
] as const;


export const BRAND_CATEGORIES = [
  "Fashion",
  "E-Commerce",
  "Creator",
  "SaaS",
  "Food & Beverage",
  "Health & Wellness",
  "Technology",
  "Entertainment",
  "Education",
  "Others",
] as const;